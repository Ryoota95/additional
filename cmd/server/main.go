package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/Ray/urlshort/internal/handler"
	"github.com/Ray/urlshort/internal/store"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	db, err := store.NewSQLiteStore("urlshort.db")
	if err != nil {
		log.Fatalf("failed to init database: %v", err)
	}
	defer db.Close()

	h := handler.New(db)

	mux := http.NewServeMux()

	// Public routes
	mux.HandleFunc("/r/", h.RedirectHandler)
	mux.HandleFunc("/auth/register", h.RegisterHandler)
	mux.HandleFunc("/auth/login", h.LoginHandler)

	// Protected routes
	mux.HandleFunc("/shorten", handler.RequireAuth(h.ShortenHandler))
	mux.HandleFunc("/qr/", handler.RequireAuthFlexible(h.QRHandler))
	mux.HandleFunc("/stats", handler.RequireAuth(h.StatsHandler))

	addr := ":8080"
	fmt.Printf("🚀 URL Shortener running at http://localhost%s\n", addr)
	log.Fatal(http.ListenAndServe(addr, corsMiddleware(mux)))
}
