package registrationprovider

import (
	"context"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/stretchr/testify/require"
	"golang.org/x/oauth2"
)

func TestGoogleProviderChecksIdentityClaims(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	require.NoError(t, err)
	const issuer = "https://accounts.google.com"
	const clientID = "fixture-client"
	const nonce = "fixture-nonce"
	fixture := func(t *testing.T, edits map[string]any) *Google {
		t.Helper()
		claims := map[string]any{"iss": issuer, "aud": clientID, "sub": "fixture-subject",
			"exp": time.Now().Add(time.Minute).Unix(), "nonce": nonce, "email": "fixture@gmail.com", "email_verified": true}
		for name, value := range edits {
			claims[name] = value
		}
		payload, err := json.Marshal(claims)
		require.NoError(t, err)
		b64 := base64.RawURLEncoding
		input := b64.EncodeToString([]byte(`{"alg":"RS256","typ":"JWT"}`)) + "." + b64.EncodeToString(payload)
		hash := sha256.Sum256([]byte(input))
		signature, err := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, hash[:])
		require.NoError(t, err)
		idToken := input + "." + b64.EncodeToString(signature)
		tokenServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]string{"access_token": "fixture", "id_token": idToken, "token_type": "Bearer"})
		}))
		t.Cleanup(tokenServer.Close)
		return &Google{
			config: oauth2.Config{ClientID: clientID, Endpoint: oauth2.Endpoint{TokenURL: tokenServer.URL, AuthStyle: oauth2.AuthStyleInParams}},
			verify: oidc.NewVerifier(issuer, &oidc.StaticKeySet{PublicKeys: []crypto.PublicKey{&key.PublicKey}}, &oidc.Config{ClientID: clientID}),
			client: tokenServer.Client(),
		}
	}
	valid, err := fixture(t, nil).Verify(context.Background(), "fixture-code", nonce, "fixture-verifier")
	require.NoError(t, err)
	require.Equal(t, "fixture-subject", valid.Subject)
	require.True(t, valid.AuthoritativeEmail)
	external, err := fixture(t, map[string]any{"email": "fixture@example.test"}).Verify(context.Background(), "fixture-code", nonce, "fixture-verifier")
	require.NoError(t, err)
	require.False(t, external.AuthoritativeEmail)
	for _, edits := range []map[string]any{
		{"nonce": "another-nonce"},
		{"aud": "another-client"},
		{"exp": time.Now().Add(-time.Minute).Unix()},
		{"iss": "https://other.example.test"},
		{"sub": ""},
	} {
		_, err := fixture(t, edits).Verify(context.Background(), "fixture-code", nonce, "fixture-verifier")
		require.Error(t, err)
	}
}
