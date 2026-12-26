package config

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type Config struct {
	Port         string
	DatabaseURL  string
	JWTSecret    string
	UploadDir    string
	AppToday     string
	CORSOrigin   string
	Registration Registration
}

func DefaultUploadDir() string {
	return filepath.Join(os.TempDir(), "clubflow-uploads")
}

func ValidateAppToday(val string) error {
	if len(val) != 10 {
		return errors.New("APP_TODAY must be a real calendar date formatted as YYYY-MM-DD")
	}
	if _, err := time.Parse("2006-01-02", val); err != nil {
		return errors.New("APP_TODAY must be a real calendar date formatted as YYYY-MM-DD")
	}
	return nil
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
		uploadDir = DefaultUploadDir()
	}
	appToday := strings.TrimSpace(os.Getenv("APP_TODAY"))
	if appToday == "" {
		appToday = "2026-11-08"
	} else if err := ValidateAppToday(appToday); err != nil {
		return Config{}, err
	}
	corsOrigin := strings.TrimSpace(os.Getenv("CORS_ORIGIN"))

	return Config{
		Port:         port,
		DatabaseURL:  dbURL,
		JWTSecret:    jwtSecret,
		UploadDir:    uploadDir,
		AppToday:     appToday,
		CORSOrigin:   corsOrigin,
		Registration: loadRegistration(),
	}, nil
}
