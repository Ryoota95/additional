# Pendek.in — URL Shortener & QR Generator

> URL shortener minimalis dibangun dengan Go. Cepat, tanpa iklan, langsung dapat QR Code.

## Tech Stack
- **Backend**: Go (net/http standard library)
- **Database**: SQLite (`github.com/mattn/go-sqlite3`)
- **QR Code**: `github.com/skip2/go-qrcode`
- **Frontend**: Vanilla HTML/CSS/JS (single page)

## run
go run ./cmd/server/main.go

## ngedit object neo brutalism
https://bennettfeely.com/clippy/

## Struktur Project

```
urlshort/
├── cmd/
│   └── server/
│       └── main.go          # Entry point
├── internal/
│   ├── handler/
│   │   └── handler.go       # HTTP handlers
│   ├── store/
│   │   └── store.go         # SQLite data layer
│   └── shortener/
│       └── shortener.go     # Code generation
├── templates/
│   └── index.html           # Frontend (single page)
├── static/                  # Static assets (opsional)
├── go.mod
├── Makefile
└── README.md
```

## Setup & Run

### 1. Prerequisites
- Go 1.21+
- GCC (untuk go-sqlite3, karena CGO)

**Linux/macOS:**
```bash
# Install GCC jika belum ada
sudo apt install gcc  # Ubuntu/Debian
brew install gcc      # macOS
```

### 2. Install dependencies
```bash
make setup
# atau: go mod tidy
```

### 3. Run server
```bash
make run
# atau: go run ./cmd/server/main.go
```

Buka browser: **http://localhost:8080**

### 4. Build binary
```bash
make build
./bin/urlshort
```

## API Endpoints

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/` | Halaman utama |
| POST | `/shorten` | Buat short URL (JSON) |
| GET | `/r/{code}` | Redirect ke URL asli |
| GET | `/qr/{code}` | Ambil QR Code (PNG) |

### POST /shorten
**Request:**
```json
{ "url": "https://contoh.com/link-panjang" }
```
**Response:**
```json
{ "short_url": "http://localhost:8080/r/aB3xY7z", "code": "aB3xY7z" }
```

## Features
- ✅ Generate short link (7 karakter random alphanumeric)
- ✅ Redirect ke URL asli
- ✅ QR Code PNG siap download & scan
- ✅ Validasi URL (harus http/https)
- ✅ Hit counter (background, non-blocking)
- ✅ Collision-safe code generation (retry up to 5x)
