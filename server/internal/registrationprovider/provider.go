package registrationprovider

import (
	"bytes"
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"clubflow/server/internal/service"
	"github.com/coreos/go-oidc/v3/oidc"
	"golang.org/x/oauth2"
)

type Google struct {
	config oauth2.Config
	verify *oidc.IDTokenVerifier
	client *http.Client
}

func NewGoogle(clientID, secret, redirect string) *Google {
	client := &http.Client{Timeout: 8 * time.Second}
	ctx := oidc.ClientContext(context.Background(), client)
	keys := oidc.NewRemoteKeySet(ctx, "https://www.googleapis.com/oauth2/v3/certs")
	return &Google{
		config: oauth2.Config{ClientID: clientID, ClientSecret: secret, RedirectURL: redirect,
			Scopes: []string{oidc.ScopeOpenID, "email", "profile"},
			Endpoint: oauth2.Endpoint{AuthURL: "https://accounts.google.com/o/oauth2/v2/auth",
				TokenURL: "https://oauth2.googleapis.com/token", AuthStyle: oauth2.AuthStyleInParams}},
		verify: oidc.NewVerifier("https://accounts.google.com", keys, &oidc.Config{ClientID: clientID}),
		client: client,
	}
}

func (g *Google) AuthorizationURL(state, nonce, verifier string) string {
	return g.config.AuthCodeURL(state, oidc.Nonce(nonce), oauth2.S256ChallengeOption(verifier))
}

func (g *Google) Verify(ctx context.Context, code, nonce, verifier string) (service.GoogleIdentity, error) {
	ctx, cancel := context.WithTimeout(oidc.ClientContext(ctx, g.client), 12*time.Second)
	defer cancel()
	tokens, err := g.config.Exchange(ctx, code, oauth2.VerifierOption(verifier))
	if err != nil {
		return service.GoogleIdentity{}, errors.New("Google token exchange failed")
	}
	raw, ok := tokens.Extra("id_token").(string)
	if !ok || len(raw) > 16<<10 {
		return service.GoogleIdentity{}, errors.New("missing or invalid Google ID token")
	}
	token, err := g.verify.Verify(ctx, raw)
	if err != nil || token.Subject == "" || subtle.ConstantTimeCompare([]byte(token.Nonce), []byte(nonce)) != 1 {
		return service.GoogleIdentity{}, errors.New("Google ID verification failed")
	}
	var claims struct {
		Email           string `json:"email"`
		Name            string `json:"name"`
		Domain          string `json:"hd"`
		AuthorizedParty string `json:"azp"`
		Verified        bool   `json:"email_verified"`
	}
	if err := token.Claims(&claims); err != nil || (claims.AuthorizedParty != "" && claims.AuthorizedParty != g.config.ClientID) ||
		(len(token.Audience) > 1 && claims.AuthorizedParty != g.config.ClientID) {
		return service.GoogleIdentity{}, errors.New("Google claims invalid")
	}
	email := strings.ToLower(claims.Email)
	return service.GoogleIdentity{Subject: token.Subject, Email: email, Name: claims.Name,
		AuthoritativeEmail: claims.Verified && (strings.HasSuffix(email, "@gmail.com") || claims.Domain != "")}, nil
}

type Resend struct {
	Key, From string
}

func (m Resend) SendCode(ctx context.Context, email, code string) error {
	payload, err := json.Marshal(map[string]any{
		"from": m.From, "to": []string{email}, "subject": "ClubFlow verification code",
		"text": "Your ClubFlow verification code is " + code + ". It expires in 10 minutes. Enter it in the browser where you started registration.",
	})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.resend.com/emails", bytes.NewReader(payload))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+m.Key)
	req.Header.Set("Content-Type", "application/json")
	client := http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	response, err := client.Do(req)
	if err != nil {
		return errors.New("mail delivery request failed")
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return errors.New("mail service rejected delivery")
	}
	return nil
}
