package store

import (
	"database/sql"
	"fmt"
	"time"

	_ "github.com/mattn/go-sqlite3"
)

type URL struct {
	ID          int64
	Code        string
	OriginalURL string
	UserID      int64
	Hits        int64
	CreatedAt   time.Time
}

type User struct {
	ID           int64
	Email        string
	PasswordHash string
	CreatedAt    time.Time
}

type SQLiteStore struct {
	db *sql.DB
}

func NewSQLiteStore(path string) (*SQLiteStore, error) {
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, fmt.Errorf("open db: %w", err)
	}
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("ping db: %w", err)
	}
	s := &SQLiteStore{db: db}
	if err := s.migrate(); err != nil {
		return nil, fmt.Errorf("migrate: %w", err)
	}
	return s, nil
}

func (s *SQLiteStore) migrate() error {
	query := `
	CREATE TABLE IF NOT EXISTS users (
		id            INTEGER PRIMARY KEY AUTOINCREMENT,
		email         TEXT NOT NULL UNIQUE,
		password_hash TEXT NOT NULL,
		created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
	);
	CREATE TABLE IF NOT EXISTS urls (
		id           INTEGER PRIMARY KEY AUTOINCREMENT,
		code         TEXT NOT NULL UNIQUE,
		original_url TEXT NOT NULL,
		user_id      INTEGER NOT NULL DEFAULT 0,
		hits         INTEGER DEFAULT 0,
		created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (user_id) REFERENCES users(id)
	);
	CREATE INDEX IF NOT EXISTS idx_code ON urls(code);
	CREATE INDEX IF NOT EXISTS idx_user_id ON urls(user_id);
	`
	_, err := s.db.Exec(query)
	return err
}

// ── USER ──

func (s *SQLiteStore) CreateUser(email, passwordHash string) error {
	_, err := s.db.Exec(`INSERT INTO users (email, password_hash) VALUES (?, ?)`, email, passwordHash)
	return err
}

func (s *SQLiteStore) FindUserByEmail(email string) (*User, error) {
	row := s.db.QueryRow(`SELECT id, email, password_hash, created_at FROM users WHERE email = ?`, email)
	var u User
	err := row.Scan(&u.ID, &u.Email, &u.PasswordHash, &u.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

// ── URL ──

func (s *SQLiteStore) Save(code, originalURL string, userID int64) error {
	_, err := s.db.Exec(`INSERT INTO urls (code, original_url, user_id) VALUES (?, ?, ?)`, code, originalURL, userID)
	return err
}

func (s *SQLiteStore) FindByCode(code string) (*URL, error) {
	row := s.db.QueryRow(`SELECT id, code, original_url, user_id, hits, created_at FROM urls WHERE code = ?`, code)
	var u URL
	err := row.Scan(&u.ID, &u.Code, &u.OriginalURL, &u.UserID, &u.Hits, &u.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (s *SQLiteStore) IncrementHits(code string) error {
	_, err := s.db.Exec(`UPDATE urls SET hits = hits + 1 WHERE code = ?`, code)
	return err
}

func (s *SQLiteStore) CodeExists(code string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM urls WHERE code = ?`, code).Scan(&count)
	return count > 0, err
}

func (s *SQLiteStore) GetStatsByUser(userID int64) ([]*URL, error) {
	rows, err := s.db.Query(
		`SELECT id, code, original_url, user_id, hits, created_at FROM urls WHERE user_id = ? ORDER BY hits DESC, created_at DESC`,
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var results []*URL
	for rows.Next() {
		var u URL
		if err := rows.Scan(&u.ID, &u.Code, &u.OriginalURL, &u.UserID, &u.Hits, &u.CreatedAt); err != nil {
			return nil, err
		}
		results = append(results, &u)
	}
	return results, rows.Err()
}

func (s *SQLiteStore) Close() error {
	return s.db.Close()
}
