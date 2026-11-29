package app_test

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"clubflow/server/internal/app"
	"github.com/stretchr/testify/require"
)

type probe struct{ err error }

func (p probe) Ping(ctx context.Context) error { return p.err }

func TestReadiness(t *testing.T) {
	tests := []struct {
		name string
		err  error
		code int
		body string
	}{
		{"database available", nil, http.StatusOK, `{"status":"ready"}`},
		{"database unavailable", errors.New("private connection details"), http.StatusServiceUnavailable, `{"status":"unavailable"}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			app.NewRouter(probe{tt.err}).ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/api/ready", nil))
			require.Equal(t, tt.code, response.Code)
			require.Equal(t, "application/json", response.Header().Get("Content-Type"))
			require.JSONEq(t, tt.body, response.Body.String())
		})
	}
}
