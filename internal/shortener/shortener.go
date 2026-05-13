package shortener

import (
	"crypto/rand"
	"math/big"
)

const (
	charset   = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	codeLen   = 7
)

// Generate returns a random alphanumeric string of length codeLen.
func Generate() (string, error) {
	result := make([]byte, codeLen)
	for i := range result {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
		if err != nil {
			return "", err
		}
		result[i] = charset[n.Int64()]
	}
	return string(result), nil
}
