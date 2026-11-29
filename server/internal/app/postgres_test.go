//go:build integration

package app_test

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"clubflow/server/internal/app"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/require"
)

func TestReadinessWithPostgres(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	require.NotEmpty(t, url, "integration tests require TEST_DATABASE_URL")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	pool, err := pgxpool.New(ctx, url)
	require.NoError(t, err)
	t.Cleanup(pool.Close)

	var version int
	require.NoError(t, pool.QueryRow(ctx, "SELECT current_setting('server_version_num')::int").Scan(&version))
	require.Equal(t, 17, version/10000)

	server := httptest.NewServer(app.NewRouter(pool))
	t.Cleanup(server.Close)
	client := server.Client()
	client.Timeout = 5 * time.Second

	check := func(code int, body string) {
		t.Helper()
		response, err := client.Get(server.URL + "/api/ready")
		require.NoError(t, err)
		defer response.Body.Close()
		require.Equal(t, code, response.StatusCode)
		data, err := io.ReadAll(response.Body)
		require.NoError(t, err)
		require.JSONEq(t, body, string(data))
	}

	check(http.StatusOK, `{"status":"ready"}`)
	pool.Close()
	check(http.StatusServiceUnavailable, `{"status":"unavailable"}`)
}
