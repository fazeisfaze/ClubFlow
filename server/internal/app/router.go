package app

import (
	"context"
	"net/http"
	"time"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/config"
	"clubflow/server/internal/httpapi"
	"clubflow/server/internal/repo/postgres"
	"clubflow/server/internal/service"
	"clubflow/server/internal/storage"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type readinessCheck interface {
	Ping(context.Context) error
}

// NewRouter preserves the lightweight readiness router for unit tests.
func NewRouter(db readinessCheck) http.Handler {
	r := chi.NewRouter()
	httpapi.MountRoutes(r, &httpapi.Handler{DB: db}, "")
	return r
}

// NewFullRouter wires the complete PA4 ClubFlow Go backend.
func NewFullRouter(pool *pgxpool.Pool, cfg config.Config) (http.Handler, *service.Service, *storage.LocalStore, error) {
	tokens, err := auth.NewTokenManager(cfg.JWTSecret, 24*time.Hour)
	if err != nil {
		return nil, nil, nil, err
	}
	files, err := storage.NewLocalStore(cfg.UploadDir)
	if err != nil {
		return nil, nil, nil, err
	}
	store := postgres.NewStore(pool)
	svc := service.New(store, files, tokens, cfg.AppToday)
	h := &httpapi.Handler{
		Svc:    svc,
		Tokens: tokens,
		DB:     store,
	}
	r := chi.NewRouter()
	httpapi.MountRoutes(r, h, cfg.CORSOrigin)
	return r, svc, files, nil
}
