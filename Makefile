.PHONY: setup run build tidy

# Download dependencies
setup:
	go mod tidy

# Run development server
run:
	go run ./cmd/server/main.go

# Build binary
build:
	go build -o bin/urlshort ./cmd/server/main.go

# Tidy modules
tidy:
	go mod tidy
