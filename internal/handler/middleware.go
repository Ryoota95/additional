package handler

import (
	"context"
	"net/http"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

type contextKey string

const (
	ContextUserID    contextKey = "user_id"
	ContextUserEmail contextKey = "user_email"
)

// RequireAuth middleware — validasi JWT dari header
func RequireAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := extractToken(r)
		if token == "" {
			http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
			return
		}
		serveWithToken(token, next, w, r)
	}
}

// RequireAuthFlexible — validasi JWT dari header ATAU query param ?token=
// Dipakai untuk endpoint image (QR) yang tidak bisa kirim header
func RequireAuthFlexible(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := extractToken(r)
		if token == "" {
			token = r.URL.Query().Get("token")
		}
		if token == "" {
			http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
			return
		}
		serveWithToken(token, next, w, r)
	}
}

func extractToken(r *http.Request) string {
	auth := r.Header.Get("Authorization")
	if strings.HasPrefix(auth, "Bearer ") {
		return strings.TrimPrefix(auth, "Bearer ")
	}
	return ""
}

func serveWithToken(tokenStr string, next http.HandlerFunc, w http.ResponseWriter, r *http.Request) {
	token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return jwtSecret, nil
	})

	if err != nil || !token.Valid {
		http.Error(w, `{"error":"invalid token"}`, http.StatusUnauthorized)
		return
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		http.Error(w, `{"error":"invalid claims"}`, http.StatusUnauthorized)
		return
	}

	userID := int64(claims["user_id"].(float64))
	email := claims["email"].(string)

	ctx := context.WithValue(r.Context(), ContextUserID, userID)
	ctx = context.WithValue(ctx, ContextUserEmail, email)
	next.ServeHTTP(w, r.WithContext(ctx))
}

func getUserID(r *http.Request) int64 {
	v, _ := r.Context().Value(ContextUserID).(int64)
	return v
}
