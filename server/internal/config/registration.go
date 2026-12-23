package config

import (
	"net/url"
	"os"
	"strings"
)

type Registration struct {
	PublicOrigin, EmailCodeSecret, MailAPIKey, MailFrom string
	GoogleClientID, GoogleClientSecret                  string
	EmailSignUp, GoogleEnabled, GoogleSignUp            bool
}

func loadRegistration() Registration {
	return Registration{
		PublicOrigin:       strings.TrimSpace(os.Getenv("AUTH_PUBLIC_ORIGIN")),
		EmailCodeSecret:    os.Getenv("AUTH_EMAIL_CODE_SECRET"),
		MailAPIKey:         os.Getenv("REGISTRATION_MAIL_API_KEY"),
		MailFrom:           os.Getenv("REGISTRATION_MAIL_FROM"),
		GoogleClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
		GoogleClientSecret: os.Getenv("GOOGLE_CLIENT_SECRET"),
		EmailSignUp:        os.Getenv("AUTH_EMAIL_SIGNUP_ENABLED") == "true",
		GoogleEnabled:      os.Getenv("AUTH_GOOGLE_ENABLED") == "true",
		GoogleSignUp:       os.Getenv("AUTH_GOOGLE_SIGNUP_ENABLED") == "true",
	}
}

func (c Registration) Origin() string {
	u, err := url.Parse(c.PublicOrigin)
	if err != nil || u.Host == "" || u.User != nil || u.Path != "" || u.RawQuery != "" || u.ForceQuery || u.Fragment != "" {
		return ""
	}
	if u.Scheme == "https" || (u.Scheme == "http" && (u.Hostname() == "localhost" || u.Hostname() == "127.0.0.1" || u.Hostname() == "::1")) {
		return u.Scheme + "://" + u.Host
	}
	return ""
}
