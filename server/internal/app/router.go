package app

import (
	"context"
	"log"
	"net/http"
	"time"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/config"
	"clubflow/server/internal/httpapi"
	"clubflow/server/internal/registrationprovider"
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
	opts := cfg.Registration
	origin := opts.Origin()
	registration := &service.Registration{
		Service: svc, CodeSecret: opts.EmailCodeSecret, GoogleSignUp: opts.GoogleSignUp, ExecutiveInvites: opts.ExecutiveInvites,
	}
	if opts.EmailSignUp {
		if origin != "" && len(opts.EmailCodeSecret) >= 32 && opts.MailAPIKey != "" && opts.MailFrom != "" {
			registration.Mailer = registrationprovider.Resend{Key: opts.MailAPIKey, From: opts.MailFrom}
		} else {
			log.Print("email signup disabled due to incomplete registration configuration")
		}
	}
	if opts.GoogleEnabled {
		if origin != "" && len(opts.EmailCodeSecret) >= 32 && opts.GoogleClientID != "" && opts.GoogleClientSecret != "" {
			registration.Google = registrationprovider.NewGoogle(opts.GoogleClientID, opts.GoogleClientSecret, origin+"/api/auth/google/callback")
		} else {
			log.Print("Google sign-in disabled due to incomplete registration configuration")
		}
	}
	h := &httpapi.Handler{
		Svc:                svc,
		Tokens:             tokens,
		DB:                 store,
		Registration:       registration,
		RegistrationOrigin: origin,
	}
	r := chi.NewRouter()
	httpapi.MountRoutes(r, h, cfg.CORSOrigin)
	return r, svc, files, nil
}
