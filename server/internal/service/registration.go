package service

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"log"
	"maps"
	"math/big"
	"net"
	"net/mail"
	"net/url"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"clubflow/server/internal/auth"
	"clubflow/server/internal/domain"
	"clubflow/server/internal/repo/postgres"
)

var (
	ErrRegistrationUnavailable = errors.New("registration is unavailable")
	ErrInvalidAttempt          = errors.New("authentication attempt is invalid or expired")
	ErrRegistrationRateLimited = errors.New("too many attempts")
	validResourceID            = regexp.MustCompile(`^[a-zA-Z0-9_-]{1,100}$`)
	validCode                  = regexp.MustCompile(`^[0-9]{8}$`)
)

type RegistrationInput struct {
	Name       string `json:"name"`
	Email      string `json:"email"`
	Password   string `json:"password"`
	ReturnTo   string `json:"returnTo"`
	Role       string `json:"role"`
	InviteCode string `json:"inviteCode"`
}

type RegistrationSession struct {
	LoginResponse
	ReturnTo string `json:"returnTo,omitempty"`
}

type RegistrationMailer interface {
	SendCode(context.Context, string, string) error
}

type GoogleIdentity struct {
	Subject, Email, Name string
	AuthoritativeEmail   bool
}

type GoogleProvider interface {
	AuthorizationURL(state, nonce, verifier string) string
	Verify(ctx context.Context, code, nonce, verifier string) (GoogleIdentity, error)
}

type Registration struct {
	Service          *Service
	Mailer           RegistrationMailer
	CodeSecret       string
	Google           GoogleProvider
	GoogleSignUp     bool
	ExecutiveInvites map[string]string
}

func (r *Registration) authorizeRole(role, invite, email string) (string, string, error) {
	switch role {
	case "", "applicant":
		if invite == "" {
			return "applicant", "", nil
		}
	case "executive":
		if len(invite) >= 32 && len(invite) <= 128 {
			if email != "" {
				if expected, ok := r.ExecutiveInvites[email]; ok && subtle.ConstantTimeCompare(digest(invite), digest(expected)) == 1 {
					return role, email, nil
				}
			} else {
				for address, expected := range r.ExecutiveInvites {
					if subtle.ConstantTimeCompare(digest(invite), digest(expected)) == 1 {
						return role, address, nil
					}
				}
			}
		}
	default:
		return "", "", domain.NewValidationError("Choose an available account type.", map[string]string{"role": "Choose Applicant or Executive."})
	}
	return "", "", domain.NewValidationError("The Executive invitation is unavailable or invalid.", map[string]string{"inviteCode": "Enter the invitation code for this address."})
}

func ApplicantReturn(raw string) string {
	if len(raw) > 512 {
		return ""
	}
	u, err := url.Parse(raw)
	if err != nil || u.IsAbs() || u.Host != "" || u.Fragment != "" || u.RawPath != "" || strings.HasPrefix(raw, "//") {
		return ""
	}
	if u.Path != "/apply" {
		if u.RawQuery == "" && (u.Path == "/pa3/mine" || u.Path == "/pa3/notifications") {
			return u.Path
		}
		return ""
	}
	q, err := url.ParseQuery(u.RawQuery)
	if err != nil || len(q) != 2 || len(q["campaignId"]) != 1 || len(q["positionId"]) != 1 ||
		!validResourceID.MatchString(q.Get("campaignId")) || !validResourceID.MatchString(q.Get("positionId")) {
		return ""
	}
	return "/apply?" + q.Encode()
}

func normalizeEmail(raw string) (string, bool) {
	email := strings.ToLower(strings.TrimSpace(raw))
	parsed, err := mail.ParseAddress(email)
	return email, err == nil && parsed.Address == email && len(email) <= 254
}

func validateRegistration(in RegistrationInput) (RegistrationInput, error) {
	in.Name = strings.TrimSpace(in.Name)
	in.ReturnTo = ApplicantReturn(in.ReturnTo)
	var valid bool
	in.Email, valid = normalizeEmail(in.Email)
	fields := map[string]string{}
	if !valid {
		fields["email"] = "Enter a valid email address."
	}
	if in.Name == "" || utf8.RuneCountInString(in.Name) > 120 || strings.ContainsAny(in.Name, "\x00\r\n") {
		fields["name"] = "Enter a name between 1 and 120 characters."
	}
	if utf8.RuneCountInString(in.Password) < 15 || len(in.Password) > 72 {
		fields["password"] = "Use at least 15 characters and at most 72 UTF-8 bytes."
	}
	if len(fields) > 0 {
		return in, domain.NewValidationError("Please correct the highlighted fields.", fields)
	}
	return in, nil
}

func opaque() string {
	var value [32]byte
	rand.Read(value[:])
	return base64.RawURLEncoding.EncodeToString(value[:])
}

func digest(value string) []byte {
	sum := sha256.Sum256([]byte(value))
	return sum[:]
}

func (r *Registration) keyed(value string) []byte {
	h := hmac.New(sha256.New, []byte(r.CodeSecret))
	h.Write([]byte(value))
	return h.Sum(nil)
}

func (r *Registration) limit(ctx context.Context, scope, value string, max int, now time.Time) error {
	key := r.keyed(scope + "\x00" + value)
	allowed, err := r.Service.Store.TakeAuthLimit(ctx, key, now.Truncate(15*time.Minute), max)
	if err != nil {
		return err
	}
	if !allowed {
		return ErrRegistrationRateLimited
	}
	return nil
}

// Use the peer address. Do not interpret client-supplied forwarding headers.
func RegistrationPeer(remote string) string {
	host, _, err := net.SplitHostPort(remote)
	if err != nil {
		return remote
	}
	return host
}

func newCode() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(100_000_000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%08d", n.Int64()), nil
}

func (r *Registration) deliverCode(ctx context.Context, email, code string) error {
	_, exists, err := r.Service.Store.FindUserByEmailOrHandle(ctx, email)
	if err != nil {
		return err
	}
	if !exists {
		if err := r.Mailer.SendCode(ctx, email, code); err != nil {
			log.Print("registration email delivery failed")
		}
	}
	return nil
}

func (r *Registration) StartEmail(ctx context.Context, in RegistrationInput, peer string) (string, error) {
	if r.Mailer == nil {
		return "", ErrRegistrationUnavailable
	}
	in, err := validateRegistration(in)
	if err != nil {
		return "", err
	}
	now := time.Now()
	if err := r.Service.Store.CleanupRegistration(ctx, now); err != nil {
		return "", err
	}
	if err := r.limit(ctx, "mail-peer", peer, 10, now); err != nil {
		return "", err
	}
	if err := r.limit(ctx, "mail-address", in.Email, 3, now); err != nil {
		return "", err
	}
	role, _, err := r.authorizeRole(in.Role, in.InviteCode, in.Email)
	if err != nil {
		return "", err
	}
	if role == "executive" {
		in.ReturnTo = ""
	}
	password, err := auth.HashPassword(in.Password)
	if err != nil {
		return "", err
	}
	handle := opaque()
	code, err := newCode()
	if err != nil {
		return "", err
	}
	attempt := postgres.EmailAttempt{Email: in.Email, Name: in.Name, PasswordHash: password, ReturnTo: in.ReturnTo, Role: role}
	if err := r.Service.Store.PutEmailAttempt(ctx, digest(handle), r.keyed(handle+code), attempt, now); err != nil {
		return "", err
	}
	return handle, r.deliverCode(ctx, in.Email, code)
}

func (r *Registration) ResendEmail(ctx context.Context, handle, peer string) error {
	if r.Mailer == nil {
		return ErrRegistrationUnavailable
	}
	now := time.Now()
	if err := r.limit(ctx, "mail-peer", peer, 10, now); err != nil {
		return err
	}
	email, err := r.Service.Store.PendingEmail(ctx, digest(handle), now)
	if err != nil {
		return err
	}
	if email == "" {
		return ErrInvalidAttempt
	}
	if err := r.limit(ctx, "mail-address", email, 3, now); err != nil {
		return err
	}
	code, err := newCode()
	if err != nil {
		return err
	}
	valid, err := r.Service.Store.ResendEmailCode(ctx, digest(handle), r.keyed(handle+code), now)
	if err != nil {
		return err
	}
	if !valid {
		return ErrRegistrationRateLimited
	}
	return r.deliverCode(ctx, email, code)
}

func (r *Registration) VerifyEmail(ctx context.Context, handle, code string) (RegistrationSession, error) {
	if r.Mailer == nil {
		return RegistrationSession{}, ErrRegistrationUnavailable
	}
	if !validCode.MatchString(code) {
		return RegistrationSession{}, domain.NewValidationError("Enter an eight-digit code.", map[string]string{"code": "Enter an eight-digit code."})
	}
	addresses := slices.Collect(maps.Keys(r.ExecutiveInvites))
	user, target, err := r.Service.Store.VerifyEmailAttempt(ctx, digest(handle), r.keyed(handle+code), "account-"+opaque(), addresses, time.Now())
	return r.finish(user, target, err)
}

func (r *Registration) finish(user domain.User, target string, err error) (RegistrationSession, error) {
	if err != nil {
		return RegistrationSession{}, err
	}
	if user.ID == "" {
		return RegistrationSession{}, ErrInvalidAttempt
	}
	session, err := r.Service.sessionFor(user)
	return RegistrationSession{LoginResponse: session, ReturnTo: target}, err
}

func (r *Registration) StartGoogle(ctx context.Context, target, role, invite, peer string) (string, string, error) {
	if r.Google == nil {
		return "", "", ErrRegistrationUnavailable
	}
	now := time.Now()
	if err := r.Service.Store.CleanupRegistration(ctx, now); err != nil {
		return "", "", err
	}
	if err := r.limit(ctx, "google-peer", peer, 20, now); err != nil {
		return "", "", err
	}
	role, executiveEmail, err := r.authorizeRole(role, invite, "")
	if err != nil {
		return "", "", err
	}
	if role == "executive" {
		if !r.GoogleSignUp {
			return "", "", ErrRegistrationUnavailable
		}
		target = ""
	}
	state, browser := opaque(), opaque()
	attempt := postgres.GoogleAttempt{Nonce: opaque(), Verifier: opaque(), ReturnTo: ApplicantReturn(target), ExecutiveEmail: executiveEmail}
	if err := r.Service.Store.PutGoogleAttempt(ctx, digest(state), digest(browser), attempt, now.Add(5*time.Minute)); err != nil {
		return "", "", err
	}
	return r.Google.AuthorizationURL(state, attempt.Nonce, attempt.Verifier), browser, nil
}

func (r *Registration) CompleteGoogle(ctx context.Context, state, browser, code string) (grant, target string, err error) {
	if r.Google == nil {
		return "", "", ErrRegistrationUnavailable
	}
	if state == "" || browser == "" {
		return "", "", ErrInvalidAttempt
	}
	a, err := r.Service.Store.TakeGoogleAttempt(ctx, digest(state), digest(browser), time.Now())
	if err != nil {
		return "", "", err
	}
	if a.Nonce == "" || code == "" {
		return "", a.ReturnTo, ErrInvalidAttempt
	}
	account, err := r.Google.Verify(ctx, code, a.Nonce, a.Verifier)
	if err != nil || account.Subject == "" {
		return "", a.ReturnTo, ErrInvalidAttempt
	}
	var candidate domain.User
	email, valid := normalizeEmail(account.Email)
	role := "applicant"
	if a.ExecutiveEmail != "" {
		if _, invited := r.ExecutiveInvites[a.ExecutiveEmail]; !invited || !valid || !account.AuthoritativeEmail || email != a.ExecutiveEmail {
			return "", a.ReturnTo, ErrInvalidAttempt
		}
		role = "executive"
	}
	if r.GoogleSignUp && account.AuthoritativeEmail && valid {
		name := strings.TrimSpace(account.Name)
		if name == "" || utf8.RuneCountInString(name) > 120 || strings.ContainsAny(name, "\x00\r\n") {
			name = "Applicant"
		}
		id := "account-" + opaque()
		candidate = domain.User{ID: id, Handle: id, Name: name, Email: email, Role: role}
	}
	grant = opaque()
	ok, err := r.Service.Store.CompleteGoogleIdentity(ctx, "https://accounts.google.com", account.Subject, candidate, digest(grant), a.ReturnTo, time.Now())
	if err != nil {
		return "", a.ReturnTo, err
	}
	if !ok {
		return "", a.ReturnTo, ErrInvalidAttempt
	}
	return grant, a.ReturnTo, nil
}

func (r *Registration) GoogleSession(ctx context.Context, grant string) (RegistrationSession, error) {
	if r.Google == nil {
		return RegistrationSession{}, ErrRegistrationUnavailable
	}
	user, target, err := r.Service.Store.TakeAuthGrant(ctx, digest(grant), time.Now())
	return r.finish(user, target, err)
}
