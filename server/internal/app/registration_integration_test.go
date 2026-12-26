//go:build integration

package app_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync"
	"testing"
	"time"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/httpapi"
	"clubflow/server/internal/repo/postgres"
	"clubflow/server/internal/service"
	"clubflow/server/migrations"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/require"
)

const registrationOrigin = "http://localhost:4173"
const executiveInvite = "fixture-executive-invitation-code-32"
const googleExecutiveInvite = "fixture-google-executive-invitation-32"

type mailCapture struct {
	code  string
	count int
}

func (m *mailCapture) SendCode(_ context.Context, _, code string) error {
	m.code = code
	m.count++
	return nil
}

type fakeGoogle struct{}

func TestRegistrationMigrationUpgradesExistingAccounts(t *testing.T) {
	e := setupPA4Env(t)
	ctx := context.Background()
	_, err := e.pool.Exec(ctx, "CREATE SCHEMA registration_upgrade_test")
	require.NoError(t, err)
	t.Cleanup(func() {
		_, err := e.pool.Exec(ctx, "DROP SCHEMA registration_upgrade_test CASCADE")
		require.NoError(t, err)
	})
	cfg := e.pool.Config()
	cfg.ConnConfig.RuntimeParams["search_path"] = "registration_upgrade_test"
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	require.NoError(t, err)
	t.Cleanup(pool.Close)
	_, err = pool.Exec(ctx, migrations.InitSQL)
	require.NoError(t, err)
	_, err = pool.Exec(ctx, `INSERT INTO users (id,handle,email,password_hash,name,role) VALUES
		('legacy','legacy','legacy@example.test','existing','Legacy','executive'),
		('duplicate','duplicate','LEGACY@example.test','existing','Duplicate','applicant')`)
	require.NoError(t, err)
	require.Error(t, postgres.Migrate(ctx, pool))
	_, err = pool.Exec(ctx, "DELETE FROM users WHERE id='duplicate'")
	require.NoError(t, err)
	require.NoError(t, postgres.Migrate(ctx, pool))
	require.NoError(t, postgres.Migrate(ctx, pool))
	user, found, err := postgres.NewStore(pool).FindUserByEmailOrHandle(ctx, "LEGACY")
	require.NoError(t, err)
	require.True(t, found)
	require.Equal(t, "legacy", user.ID)
	require.Equal(t, "executive", user.Role)
	require.Equal(t, "existing", user.PasswordHash)
	_, err = pool.Exec(ctx, `INSERT INTO users (id,handle,email,name,role)
		VALUES ('new','new','LEGACY@example.test','Duplicate','applicant')`)
	require.Error(t, err)
}

func (fakeGoogle) AuthorizationURL(state, _, _ string) string {
	return "https://example.test/authorize?" + url.Values{"state": {state}}.Encode()
}

func (fakeGoogle) Verify(_ context.Context, code, _, _ string) (service.GoogleIdentity, error) {
	account := service.GoogleIdentity{Subject: "fixture-subject", Name: "Test Applicant", Email: "google-user@example.test", AuthoritativeEmail: true}
	switch code {
	case "changed-email":
		account.Email = "changed@example.test"
	case "collision":
		account.Subject = "another-subject"
		account.Email = "exec@clubflow.test"
	case "invalid":
		return service.GoogleIdentity{}, errors.New("invalid provider claims or nonce")
	case "executive":
		account.Subject = "executive-fixture-subject"
		account.Email = "google-leader@example.test"
	}
	return account, nil
}

func registrationServer(t *testing.T, e *testEnv, mail *mailCapture) *httptest.Server {
	t.Helper()
	tokens, err := auth.NewTokenManager("test-only-jwt-secret-key-for-registration", time.Hour)
	require.NoError(t, err)
	svc := service.New(postgres.NewStore(e.pool), nil, tokens, "")
	router := chi.NewRouter()
	httpapi.MountRoutes(router, &httpapi.Handler{DB: svc.Store, Svc: svc, Tokens: tokens,
		RegistrationOrigin: registrationOrigin, Registration: &service.Registration{
			Service: svc, Mailer: mail, CodeSecret: "test-only-registration-configuration", Google: fakeGoogle{}, GoogleSignUp: true,
			ExecutiveInvites: map[string]string{"leader@example.test": executiveInvite, "google-leader@example.test": googleExecutiveInvite},
		}}, "")
	srv := httptest.NewServer(router)
	t.Cleanup(srv.Close)
	return srv
}

func TestExecutiveEmailRegistrationRequiresInvitationAndMailbox(t *testing.T) {
	e := setupPA4Env(t)
	mail := &mailCapture{}
	srv := registrationServer(t, e, mail)
	in := map[string]string{"role": "executive", "email": "other@example.test", "name": "Executive User", "password": "registration test phrase", "inviteCode": executiveInvite}
	response, _ := registrationJSON(t, srv, "/api/auth/register", in, nil)
	require.Equal(t, http.StatusBadRequest, response.StatusCode)
	require.Zero(t, mail.count)
	in["email"] = " LEADER@example.test "
	response, data := registrationJSON(t, srv, "/api/auth/register", in, nil)
	require.Equal(t, http.StatusAccepted, response.StatusCode, string(data))
	require.Len(t, response.Cookies(), 1)
	cookie := response.Cookies()[0]
	var count int
	require.NoError(t, e.pool.QueryRow(context.Background(), "SELECT count(*) FROM users WHERE email='leader@example.test'").Scan(&count))
	require.Zero(t, count)
	response, data = registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": mail.code}, cookie)
	require.Equal(t, http.StatusCreated, response.StatusCode, string(data))
	var session service.RegistrationSession
	require.NoError(t, json.Unmarshal(data, &session))
	require.Equal(t, "executive", session.User.Role)
	req, err := http.NewRequest(http.MethodGet, srv.URL+"/api/campaigns/recruitment-2026", nil)
	require.NoError(t, err)
	req.Header.Set("Authorization", "Bearer "+session.Token)
	response, err = srv.Client().Do(req)
	require.NoError(t, err)
	defer response.Body.Close()
	require.Equal(t, http.StatusOK, response.StatusCode)
}

func TestExecutiveGoogleRegistrationRequiresInvitedProviderEmail(t *testing.T) {
	e := setupPA4Env(t)
	srv := registrationServer(t, e, &mailCapture{})
	complete := func(code, role, invitation string) *http.Response {
		t.Helper()
		form := url.Values{"role": {role}, "inviteCode": {invitation}}
		start, _ := registrationRequest(t, srv, "POST", "/api/auth/google/start", registrationOrigin, "application/x-www-form-urlencoded", strings.NewReader(form.Encode()), nil)
		require.Equal(t, http.StatusSeeOther, start.StatusCode)
		require.Len(t, start.Cookies(), 1)
		location, err := start.Location()
		require.NoError(t, err)
		require.NotContains(t, location.String(), googleExecutiveInvite)
		path := "/api/auth/google/callback?" + url.Values{"state": {location.Query().Get("state")}, "code": {code}}.Encode()
		response, _ := registrationRequest(t, srv, "GET", path, "", "", nil, start.Cookies()[0])
		return response
	}
	failed := complete("uninvited", "executive", googleExecutiveInvite)
	require.Contains(t, failed.Header.Get("Location"), "/#/signin?")
	for _, input := range []struct{ role, invite string }{{"executive", googleExecutiveInvite}, {"applicant", ""}} {
		result := complete("executive", input.role, input.invite)
		require.Equal(t, registrationOrigin+"/#/auth/google/complete", result.Header.Get("Location"))
		var grant *http.Cookie
		for _, cookie := range result.Cookies() {
			if cookie.Name == "clubflow_google_grant" {
				grant = cookie
			}
		}
		require.NotNil(t, grant)
		response, data := registrationJSON(t, srv, "/api/auth/google/session", struct{}{}, grant)
		require.Equal(t, http.StatusOK, response.StatusCode, string(data))
		var session service.RegistrationSession
		require.NoError(t, json.Unmarshal(data, &session))
		require.Equal(t, "executive", session.User.Role)
	}
}

func registrationRequest(t *testing.T, srv *httptest.Server, method, path, origin, contentType string, body io.Reader, cookie *http.Cookie) (*http.Response, []byte) {
	t.Helper()
	req, err := http.NewRequest(method, srv.URL+path, body)
	require.NoError(t, err)
	req.Header.Set("Content-Type", contentType)
	req.Header.Set("Origin", origin)
	if cookie != nil {
		req.AddCookie(cookie)
	}
	client := *srv.Client()
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	res, err := client.Do(req)
	require.NoError(t, err)
	defer res.Body.Close()
	data, err := io.ReadAll(res.Body)
	require.NoError(t, err)
	return res, data
}

func registrationJSON(t *testing.T, srv *httptest.Server, path string, body any, cookie *http.Cookie) (*http.Response, []byte) {
	t.Helper()
	data, err := json.Marshal(body)
	require.NoError(t, err)
	return registrationRequest(t, srv, "POST", path, registrationOrigin, "application/json", bytes.NewReader(data), cookie)
}

func TestEmailRegistrationPersistsOnlyAfterVerification(t *testing.T) {
	e := setupPA4Env(t)
	mail := &mailCapture{}
	srv := registrationServer(t, e, mail)
	input := map[string]string{"name": "Applicant Example", "email": " New@Example.test ", "password": "registration test phrase", "returnTo": "/apply?campaignId=camp-2&positionId=pos-3"}
	resp, _ := registrationRequest(t, srv, "POST", "/api/auth/register", "https://other.test", "application/json", strings.NewReader("{}"), nil)
	require.Equal(t, http.StatusForbidden, resp.StatusCode)
	input["role"] = "executive"
	resp, _ = registrationJSON(t, srv, "/api/auth/register", input, nil)
	require.Equal(t, http.StatusBadRequest, resp.StatusCode)
	delete(input, "role")
	resp, data := registrationJSON(t, srv, "/api/auth/register", input, nil)
	require.Equal(t, http.StatusAccepted, resp.StatusCode, string(data))
	require.Len(t, resp.Cookies(), 1)
	cookie := resp.Cookies()[0]
	require.True(t, cookie.HttpOnly)
	var count int
	require.NoError(t, e.pool.QueryRow(context.Background(), "SELECT count(*) FROM users WHERE email='new@example.test'").Scan(&count))
	require.Zero(t, count)
	require.Len(t, mail.code, 8)
	wrongCode := "00000000"
	if wrongCode == mail.code {
		wrongCode = "11111111"
	}
	resp, _ = registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": wrongCode}, cookie)
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	resp, _ = registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": mail.code}, nil)
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	type verificationResult struct {
		status int
		body   []byte
	}
	results := make(chan verificationResult, 2)
	var requests sync.WaitGroup
	for range 2 {
		requests.Add(1)
		go func() {
			defer requests.Done()
			resp, body := registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": mail.code}, cookie)
			results <- verificationResult{resp.StatusCode, body}
		}()
	}
	requests.Wait()
	close(results)
	var statuses []int
	var created service.RegistrationSession
	for result := range results {
		statuses = append(statuses, result.status)
		if result.status == http.StatusCreated {
			require.NoError(t, json.Unmarshal(result.body, &created))
		}
	}
	require.ElementsMatch(t, []int{http.StatusCreated, http.StatusConflict}, statuses)
	require.Equal(t, "applicant", created.User.Role)
	require.Equal(t, input["returnTo"], created.ReturnTo)
	require.NotEmpty(t, created.Token)
	resp, _ = registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": mail.code}, cookie)
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	restarted := registrationServer(t, e, mail)
	resp, data = registrationJSON(t, restarted, "/api/auth/login", map[string]string{"email": "NEW@example.test", "password": input["password"]}, nil)
	require.Equal(t, http.StatusOK, resp.StatusCode, string(data))
	require.Contains(t, string(data), created.User.ID)
	resp, _ = registrationJSON(t, srv, "/api/auth/register", input, nil)
	require.Equal(t, http.StatusAccepted, resp.StatusCode)
	require.Equal(t, 1, mail.count)
}

func TestEmailRegistrationResendAndExpiry(t *testing.T) {
	e := setupPA4Env(t)
	mail := &mailCapture{}
	srv := registrationServer(t, e, mail)
	in := map[string]string{"name": "Example Applicant", "email": "resend@example.test", "password": "registration test phrase"}
	start, _ := registrationJSON(t, srv, "/api/auth/register", in, nil)
	require.Equal(t, http.StatusAccepted, start.StatusCode)
	require.Len(t, start.Cookies(), 1)
	cookie := start.Cookies()[0]
	ctx := context.Background()
	_, err := e.pool.Exec(ctx, "UPDATE email_registration_attempts SET sent_at=now()-interval '61 seconds'")
	require.NoError(t, err)
	resend, _ := registrationJSON(t, srv, "/api/auth/register/resend", struct{}{}, cookie)
	require.Equal(t, http.StatusAccepted, resend.StatusCode)
	require.Equal(t, 2, mail.count)
	_, err = e.pool.Exec(ctx, "UPDATE email_registration_attempts SET expires_at=now()-interval '1 second'")
	require.NoError(t, err)
	res, _ := registrationJSON(t, srv, "/api/auth/register/verify", map[string]string{"code": mail.code}, cookie)
	require.Equal(t, http.StatusConflict, res.StatusCode)
}

func TestGoogleRegistrationUsesIdentityAndOneTimeGrant(t *testing.T) {
	e := setupPA4Env(t)
	srv := registrationServer(t, e, &mailCapture{})
	finish := func(code string) *http.Cookie {
		t.Helper()
		form := url.Values{"returnTo": {"/apply?campaignId=camp-2&positionId=pos-3"}}
		start, _ := registrationRequest(t, srv, "POST", "/api/auth/google/start", registrationOrigin, "application/x-www-form-urlencoded", strings.NewReader(form.Encode()), nil)
		require.Equal(t, http.StatusSeeOther, start.StatusCode)
		require.Len(t, start.Cookies(), 1)
		location, err := start.Location()
		require.NoError(t, err)
		query := url.Values{"state": {location.Query().Get("state")}, "code": {code}}
		if code == "cancel" {
			query = url.Values{"state": {location.Query().Get("state")}, "error": {"access_denied"}}
		}
		callback := "/api/auth/google/callback?" + query.Encode()
		invalid, _ := registrationRequest(t, srv, "GET", callback, "", "", nil, nil)
		require.Contains(t, invalid.Header.Get("Location"), "/#/signin?")
		res, _ := registrationRequest(t, srv, "GET", callback, "", "", nil, start.Cookies()[0])
		require.Equal(t, http.StatusSeeOther, res.StatusCode)
		replayed, _ := registrationRequest(t, srv, "GET", callback, "", "", nil, start.Cookies()[0])
		require.Contains(t, replayed.Header.Get("Location"), "/#/signin?")
		if code == "collision" || code == "invalid" || code == "cancel" {
			require.Contains(t, res.Header.Get("Location"), "/#/signin?")
			return nil
		}
		require.Equal(t, registrationOrigin+"/#/auth/google/complete", res.Header.Get("Location"))
		for _, cookie := range res.Cookies() {
			if cookie.Name == "clubflow_google_grant" {
				require.True(t, cookie.HttpOnly)
				return cookie
			}
		}
		t.Fatal("missing session grant")
		return nil
	}
	grant := finish("first")
	response, data := registrationJSON(t, srv, "/api/auth/google/session", struct{}{}, grant)
	require.Equal(t, http.StatusOK, response.StatusCode, string(data))
	var original service.RegistrationSession
	require.NoError(t, json.Unmarshal(data, &original))
	require.Equal(t, "applicant", original.User.Role)
	response, data = registrationJSON(t, srv, "/api/auth/login", map[string]string{"email": "google-user@example.test", "password": "any test password"}, nil)
	require.Equal(t, http.StatusUnauthorized, response.StatusCode, string(data))
	response, _ = registrationJSON(t, srv, "/api/auth/google/session", struct{}{}, grant)
	require.Equal(t, http.StatusConflict, response.StatusCode)
	response, data = registrationJSON(t, srv, "/api/auth/google/session", struct{}{}, finish("changed-email"))
	require.Equal(t, http.StatusOK, response.StatusCode, string(data))
	require.Contains(t, string(data), original.User.ID)
	require.Nil(t, finish("collision"))
	require.Nil(t, finish("invalid"))
	require.Nil(t, finish("cancel"))
	var count int
	require.NoError(t, e.pool.QueryRow(context.Background(), "SELECT count(*) FROM user_identities").Scan(&count))
	require.Equal(t, 1, count)
}
