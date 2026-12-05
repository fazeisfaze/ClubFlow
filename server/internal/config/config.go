package config

import (
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

var datePattern = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)

type Config struct {
	Port        string
	DatabaseURL string
	JWTSecret   string
	UploadDir   string
	AppToday    string
	CORSOrigin  string
}

func Load() (Config, error) {
	dbURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if dbURL == "" {
		return Config{}, errors.New("DATABASE_URL is required")
	}
	jwtSecret := os.Getenv("JWT_SECRET")
	if strings.TrimSpace(jwtSecret) == "" {
		return Config{}, errors.New("JWT_SECRET is required (no fallback secret is permitted)")
	}
	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "3001"
	}
	uploadDir := strings.TrimSpace(os.Getenv("UPLOAD_DIR"))
	if uploadDir == "" {
		uploadDir = filepath.Join(os.TempDir(), "clubflow-uploads")
	}
	appToday := strings.TrimSpace(os.Getenv("APP_TODAY"))
	if appToday == "" {
		appToday = "2026-11-08"
	} else if !datePattern.MatchString(appToday) {
		return Config{}, errors.New("APP_TODAY must be formatted as YYYY-MM-DD")
	}
	corsOrigin := strings.TrimSpace(os.Getenv("CORS_ORIGIN"))

	return Config{
		Port:        port,
		DatabaseURL: dbURL,
		JWTSecret:   jwtSecret,
		UploadDir:   uploadDir,
		AppToday:    appToday,
		CORSOrigin:  corsOrigin,
	}, nil
}
