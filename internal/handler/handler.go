package handler

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"strings"

	"github.com/Ray/urlshort/internal/shortener"
	"github.com/Ray/urlshort/internal/store"
	"github.com/skip2/go-qrcode"
)

type Store interface {
	Save(code, originalURL string, userID int64) error
	FindByCode(code string) (*store.URL, error)
	IncrementHits(code string) error
	CodeExists(code string) (bool, error)
	GetStatsByUser(userID int64) ([]*store.URL, error)
	CreateUser(email, passwordHash string) error
	FindUserByEmail(email string) (*store.User, error)
}

type Handler struct {
	store Store
}

func New(s Store) *Handler {
	return &Handler{store: s}
}

type shortenRequest struct {
	URL   string `json:"url"`
	Alias string `json:"alias"`
}

type shortenResponse struct {
	ShortURL string `json:"short_url"`
	Code     string `json:"code"`
	Error    string `json:"error,omitempty"`
}

// ShortenHandler handles POST /shorten — requires auth
func (h *Handler) ShortenHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID := getUserID(r)

	var req shortenRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		jsonError(w, "invalid request body", http.StatusBadRequest)
		return
	}

	rawURL := strings.TrimSpace(req.URL)
	if rawURL == "" {
		jsonError(w, "URL tidak boleh kosong", http.StatusBadRequest)
		return
	}
	parsed, err := url.ParseRequestURI(rawURL)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		jsonError(w, "URL tidak valid. Gunakan format http:// atau https://", http.StatusBadRequest)
		return
	}

	alias := strings.TrimSpace(req.Alias)
	var code string
	if alias != "" {
		if len(alias) < 3 || len(alias) > 30 {
			jsonError(w, "Alias harus 3-30 karakter", http.StatusBadRequest)
			return
		}
		for _, c := range alias {
			if !((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '-') {
				jsonError(w, "Alias hanya boleh huruf, angka, dan tanda hubung (-)", http.StatusBadRequest)
				return
			}
		}
		exists, err := h.store.CodeExists(alias)
		if err != nil {
			jsonError(w, "database error", http.StatusInternalServerError)
			return
		}
		if exists {
			jsonError(w, "Alias sudah dipakai, coba yang lain", http.StatusConflict)
			return
		}
		code = alias
	} else {
		for i := 0; i < 5; i++ {
			code, err = shortener.Generate()
			if err != nil {
				jsonError(w, "gagal generate kode", http.StatusInternalServerError)
				return
			}
			exists, err := h.store.CodeExists(code)
			if err != nil {
				jsonError(w, "database error", http.StatusInternalServerError)
				return
			}
			if !exists {
				break
			}
		}
	}

	if err := h.store.Save(code, rawURL, userID); err != nil {
		log.Printf("save error: %v", err)
		jsonError(w, "gagal menyimpan URL", http.StatusInternalServerError)
		return
	}

	baseURL := fmt.Sprintf("http://%s", r.Host)
	shortURL := fmt.Sprintf("%s/r/%s", baseURL, code)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(shortenResponse{ShortURL: shortURL, Code: code})
}

// RedirectHandler handles GET /r/{code} — public, no auth needed
func (h *Handler) RedirectHandler(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/r/")
	if code == "" {
		http.NotFound(w, r)
		return
	}

	record, err := h.store.FindByCode(code)
	if err != nil {
		log.Printf("find error: %v", err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}
	if record == nil {
		http.NotFound(w, r)
		return
	}

	go func() {
		if err := h.store.IncrementHits(code); err != nil {
			log.Printf("increment hits error: %v", err)
		}
	}()

	http.Redirect(w, r, record.OriginalURL, http.StatusFound)
}

// QRHandler handles GET /qr/{code} — requires auth
func (h *Handler) QRHandler(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/qr/")
	if code == "" {
		http.NotFound(w, r)
		return
	}

	userID := getUserID(r)
	record, err := h.store.FindByCode(code)
	if err != nil || record == nil {
		http.NotFound(w, r)
		return
	}

	// Hanya pemilik yang bisa akses QR
	if record.UserID != userID {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	baseURL := fmt.Sprintf("http://%s", r.Host)
	shortURL := fmt.Sprintf("%s/r/%s", baseURL, code)

	png, err := qrcode.Encode(shortURL, qrcode.Medium, 256)
	if err != nil {
		http.Error(w, "gagal generate QR code", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "image/png")
	w.Header().Set("Cache-Control", "public, max-age=3600")
	w.Write(png)
}

// StatsHandler handles GET /stats — returns URLs milik user yang login
func (h *Handler) StatsHandler(w http.ResponseWriter, r *http.Request) {
	userID := getUserID(r)

	urls, err := h.store.GetStatsByUser(userID)
	if err != nil {
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}

	type statItem struct {
		Code        string `json:"code"`
		OriginalURL string `json:"original_url"`
		Hits        int64  `json:"hits"`
		CreatedAt   string `json:"created_at"`
	}

	items := make([]statItem, 0, len(urls))
	for _, u := range urls {
		items = append(items, statItem{
			Code:        u.Code,
			OriginalURL: u.OriginalURL,
			Hits:        u.Hits,
			CreatedAt:   u.CreatedAt.Format("2006-01-02 15:04:05"),
		})
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(items)
}

func jsonError(w http.ResponseWriter, msg string, code int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(shortenResponse{Error: msg})
}
