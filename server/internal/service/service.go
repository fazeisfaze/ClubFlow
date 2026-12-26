package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"strings"
	"time"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/domain"
	"clubflow/server/internal/repo/postgres"
	"clubflow/server/internal/storage"
)

type Service struct {
	Store       *postgres.Store
	Files       *storage.LocalStore
	Tokens      *auth.TokenManager
	DefaultDate string
}

func New(store *postgres.Store, files *storage.LocalStore, tokens *auth.TokenManager, defaultDate string) *Service {
	if defaultDate == "" {
		defaultDate = "2026-11-08"
	}
	return &Service{
		Store:       store,
		Files:       files,
		Tokens:      tokens,
		DefaultDate: defaultDate,
	}
}

func (s *Service) newID(prefix string) string {
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	return prefix + "-" + hex.EncodeToString(b)
}

func (s *Service) nextSeqID(ctx context.Context, table, prefix string, zeroPad int) string {
	var next int
	query := ""
	switch table {
	case "campaigns":
		query = `SELECT nextval('seq_campaigns')`
	case "departments":
		query = `SELECT nextval('seq_departments')`
	case "positions":
		query = `SELECT nextval('seq_positions')`
	case "applications":
		query = `SELECT nextval('seq_applications')`
	default:
		return s.newID(prefix)
	}
	if err := s.Store.Pool.QueryRow(ctx, query).Scan(&next); err != nil {
		return s.newID(prefix)
	}
	if zeroPad > 0 {
		num := itoa(next)
		for len(num) < zeroPad {
			num = "0" + num
		}
		return prefix + num
	}
	return prefix + "-" + itoa(next)
}

func (s *Service) nowISO() string {
	loc := time.FixedZone("Asia/Ho_Chi_Minh", 7*3600)
	return time.Now().In(loc).Format(time.RFC3339)
}

type LoginResponse struct {
	Token string      `json:"token"`
	User  domain.User `json:"user"`
}

func (s *Service) Login(ctx context.Context, email, password string) (LoginResponse, error) {
	fields := map[string]string{}
	email = strings.TrimSpace(email)
	if email == "" || len(email) > 254 {
		fields["email"] = "Enter a valid email address."
	}
	if password == "" || len(password) > 128 {
		fields["password"] = "Password is required."
	}
	if len(fields) > 0 {
		return LoginResponse{}, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}

	user, ok, err := s.Store.FindUserByEmailOrHandle(ctx, email)
	if err != nil {
		return LoginResponse{}, err
	}
	if !ok || !auth.CheckPassword(user.PasswordHash, password) {
		return LoginResponse{}, domain.NewUnauthorized("Invalid email or password.")
	}

	return s.sessionFor(user)
}

func (s *Service) sessionFor(user domain.User) (LoginResponse, error) {
	token, err := s.Tokens.Sign(auth.Claims{
		Sub:        user.ID,
		Role:       user.Role,
		Name:       user.Name,
		ResourceID: user.ResourceID,
	})
	if err != nil {
		return LoginResponse{}, err
	}
	return LoginResponse{
		Token: token,
		User:  user,
	}, nil
}
