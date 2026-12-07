package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strings"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/domain"
)

type ctxKey string

const userCtxKey ctxKey = "auth_user"

type AuthUser struct {
	ID         string
	Role       string
	Name       string
	ResourceID string
}

func UserFromContext(ctx context.Context) (AuthUser, bool) {
	u, ok := ctx.Value(userCtxKey).(AuthUser)
	return u, ok
}

type errorEnvelope struct {
	Error *domain.AppError `json:"error"`
}

func WriteJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func WriteError(w http.ResponseWriter, err error) {
	var appErr *domain.AppError
	if errors.As(err, &appErr) {
		if appErr.Fields == nil {
			appErr.Fields = map[string]string{}
		}
		if appErr.Details == nil {
			appErr.Details = map[string]any{}
		}
		WriteJSON(w, appErr.Status, errorEnvelope{Error: appErr})
		return
	}
	log.Printf("internal error: %v", err)
	WriteJSON(w, http.StatusInternalServerError, errorEnvelope{
		Error: &domain.AppError{
			Status:  http.StatusInternalServerError,
			Code:    "INTERNAL_ERROR",
			Message: "An unexpected error occurred.",
			Fields:  map[string]string{},
			Details: map[string]any{},
		},
	})
}

func DecodeStrictJSON(r *http.Request, dst any) error {
	if r.Body == nil {
		return domain.NewValidationError("Request body is required.", map[string]string{})
	}
	dec := json.NewDecoder(io.LimitReader(r.Body, 2<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		var typeErr *json.UnmarshalTypeError
		if errors.As(err, &typeErr) && typeErr.Field != "" {
			return domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
				typeErr.Field: "Invalid value type.",
			})
		}
		if msg := err.Error(); strings.HasPrefix(msg, "json: unknown field ") {
			field := strings.Trim(strings.TrimPrefix(msg, "json: unknown field "), `"`)
			if field != "" {
				return domain.NewValidationError("Please correct the highlighted fields.", map[string]string{
					field: "Unknown field.",
				})
			}
		}
		return domain.NewValidationError("Malformed or invalid JSON body.", map[string]string{})
	}
	var extra any
	if err := dec.Decode(&extra); err != io.EOF {
		return domain.NewValidationError("Unexpected trailing JSON content.", map[string]string{})
	}
	return nil
}

func RecoverMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if rec := recover(); rec != nil {
				log.Printf("panic recovered on %s %s", r.Method, r.URL.Path)
				WriteError(w, errors.New("panic"))
			}
		}()
		next.ServeHTTP(w, r)
	})
}

// CORSMiddleware implements S3: emit Access-Control-Allow-Origin ONLY when CORS_ORIGIN is explicitly configured and matches.
func CORSMiddleware(allowedOrigin string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if allowedOrigin != "" && allowedOrigin != "*" {
				origin := r.Header.Get("Origin")
				if origin == allowedOrigin {
					w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
					w.Header().Set("Vary", "Origin")
					w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
					w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
				}
			}
			if r.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func RequireAuth(tokens *auth.TokenManager, allowedRoles ...string) func(http.Handler) http.Handler {
	roleSet := map[string]bool{}
	for _, r := range allowedRoles {
		roleSet[r] = true
	}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hdr := r.Header.Get("Authorization")
			if !strings.HasPrefix(hdr, "Bearer ") {
				WriteError(w, domain.NewUnauthorized("Missing bearer token."))
				return
			}
			raw := strings.TrimSpace(strings.TrimPrefix(hdr, "Bearer "))
			claims, err := tokens.Verify(raw)
			if err != nil {
				WriteError(w, domain.NewUnauthorized("Invalid or expired token."))
				return
			}
			if len(roleSet) > 0 && !roleSet[claims.Role] {
				WriteError(w, domain.NewForbidden("Role not allowed for this resource."))
				return
			}
			ctx := context.WithValue(r.Context(), userCtxKey, AuthUser{
				ID:         claims.Sub,
				Role:       claims.Role,
				Name:       claims.Name,
				ResourceID: claims.ResourceID,
			})
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
