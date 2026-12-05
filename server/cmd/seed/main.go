package main

import (
	"context"
	"errors"
	"log"
	"os"
	"strings"
	"time"

	"clubflow/server/internal/config"
	"clubflow/server/internal/repo/postgres"
	"clubflow/server/internal/storage"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	dbURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if dbURL == "" {
		return errors.New("DATABASE_URL is required")
	}
	uploadDir := strings.TrimSpace(os.Getenv("UPLOAD_DIR"))
	if uploadDir == "" {
		uploadDir = config.DefaultUploadDir()
	}
	appToday := strings.TrimSpace(os.Getenv("APP_TODAY"))
	if appToday == "" {
		appToday = "2026-11-08"
	} else if err := config.ValidateAppToday(appToday); err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	files, err := storage.NewLocalStore(uploadDir)
	if err != nil {
		return err
	}
	if err := postgres.Seed(ctx, pool, files, appToday); err != nil {
		return err
	}
	log.Printf("clubflow-seed: seeded deterministic PA4 dataset (APP_TODAY=%s, UPLOAD_DIR=%s)", appToday, files.BaseDir())
	return nil
}
