package httpapi

import (
	"errors"
	"mime"
	"net/http"
	"net/url"
	"strings"

	"clubflow/server/internal/domain"
	"clubflow/server/internal/service"
	"github.com/go-chi/chi/v5"
)

const (
	emailCookie   = "clubflow_registration"
	googleCookie  = "clubflow_google_attempt"
	sessionCookie = "clubflow_google_grant"
	emailPath     = "/api/auth/register"
	callbackPath  = "/api/auth/google/callback"
	sessionPath   = "/api/auth/google/session"
)

func registrationHeaders(w http.ResponseWriter) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Referrer-Policy", "no-referrer")
}

func (h *Handler) mountRegistration(r chi.Router) {
	r.Get("/api/auth/capabilities", func(w http.ResponseWriter, r *http.Request) {
		registrationHeaders(w)
		reg := h.Registration
		WriteJSON(w, http.StatusOK, map[string]bool{
			"emailSignUp": reg != nil && reg.Mailer != nil, "googleSignIn": reg != nil && reg.Google != nil,
			"googleSignUp":    reg != nil && reg.Google != nil && reg.GoogleSignUp,
			"executiveSignUp": reg != nil && len(reg.ExecutiveInvites) > 0 && (reg.Mailer != nil || reg.Google != nil && reg.GoogleSignUp),
		})
	})
	if h.Registration == nil {
		return
	}
	r.Post(emailPath, h.startEmail)
	r.Post(emailPath+"/resend", h.resendEmail)
	r.Post(emailPath+"/verify", h.verifyEmail)
	r.Post("/api/auth/google/start", h.startGoogle)
	r.Get(callbackPath, h.googleCallback)
	r.Post(sessionPath, h.googleSession)
}

func (h *Handler) registrationRequest(w http.ResponseWriter, r *http.Request, contentType string) bool {
	registrationHeaders(w)
	if h.RegistrationOrigin == "" {
		writeRegistrationError(w, service.ErrRegistrationUnavailable)
		return false
	}
	if r.Header.Get("Origin") != h.RegistrationOrigin {
		WriteError(w, &domain.AppError{Status: http.StatusForbidden, Code: "FORBIDDEN", Message: "This request must come from ClubFlow."})
		return false
	}
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != contentType {
		WriteError(w, domain.NewValidationError("Invalid request format.", nil))
		return false
	}
	r.Body = http.MaxBytesReader(w, r.Body, 8<<10)
	return true
}

func (h *Handler) cookie(w http.ResponseWriter, name, path, value string, age int) {
	http.SetCookie(w, &http.Cookie{Name: name, Path: path, Value: value, MaxAge: age, HttpOnly: true,
		Secure: strings.HasPrefix(h.RegistrationOrigin, "https://"), SameSite: http.SameSiteLaxMode})
}

func readCookie(r *http.Request, name string) string {
	cookie, err := r.Cookie(name)
	if err != nil {
		return ""
	}
	return cookie.Value
}

func writeRegistrationError(w http.ResponseWriter, err error) {
	var applicationError *domain.AppError
	switch {
	case errors.As(err, &applicationError):
		WriteError(w, err)
	case errors.Is(err, service.ErrInvalidAttempt):
		WriteError(w, &domain.AppError{Status: http.StatusConflict, Code: "AUTH_ATTEMPT_INVALID",
			Message: "The attempt is invalid or expired. Try again or use the existing sign-in method."})
	case errors.Is(err, service.ErrRegistrationRateLimited):
		w.Header().Set("Retry-After", "900")
		WriteError(w, &domain.AppError{Status: http.StatusTooManyRequests, Code: "RATE_LIMITED", Message: "Too many attempts. Try again later."})
	default:
		WriteError(w, &domain.AppError{Status: http.StatusServiceUnavailable, Code: "REGISTRATION_UNAVAILABLE", Message: "Registration is temporarily unavailable."})
	}
}

func (h *Handler) startEmail(w http.ResponseWriter, r *http.Request) {
	if !h.registrationRequest(w, r, "application/json") {
		return
	}
	var in service.RegistrationInput
	if err := DecodeStrictJSON(r, &in); err != nil {
		WriteError(w, err)
		return
	}
	attempt, err := h.Registration.StartEmail(r.Context(), in, service.RegistrationPeer(r.RemoteAddr))
	if err != nil {
		writeRegistrationError(w, err)
		return
	}
	h.cookie(w, emailCookie, emailPath, attempt, 600)
	WriteJSON(w, http.StatusAccepted, verificationInstructions())
}

func verificationInstructions() map[string]string {
	return map[string]string{"message": "Check your email for a verification code or sign in with your existing account."}
}

func (h *Handler) resendEmail(w http.ResponseWriter, r *http.Request) {
	if !h.registrationRequest(w, r, "application/json") || !readEmptyRegistrationJSON(w, r) {
		return
	}
	attempt := readCookie(r, emailCookie)
	if err := h.Registration.ResendEmail(r.Context(), attempt, service.RegistrationPeer(r.RemoteAddr)); err != nil {
		writeRegistrationError(w, err)
		return
	}
	h.cookie(w, emailCookie, emailPath, attempt, 600)
	WriteJSON(w, http.StatusAccepted, verificationInstructions())
}

func readEmptyRegistrationJSON(w http.ResponseWriter, r *http.Request) bool {
	var in struct{}
	if err := DecodeStrictJSON(r, &in); err != nil {
		WriteError(w, err)
		return false
	}
	return true
}

func (h *Handler) verifyEmail(w http.ResponseWriter, r *http.Request) {
	if !h.registrationRequest(w, r, "application/json") {
		return
	}
	var in struct {
		Code string `json:"code"`
	}
	if err := DecodeStrictJSON(r, &in); err != nil {
		WriteError(w, err)
		return
	}
	session, err := h.Registration.VerifyEmail(r.Context(), readCookie(r, emailCookie), in.Code)
	if err != nil {
		writeRegistrationError(w, err)
		return
	}
	h.cookie(w, emailCookie, emailPath, "", -1)
	WriteJSON(w, http.StatusCreated, session)
}

func (h *Handler) googleFailure(w http.ResponseWriter, r *http.Request, target string) {
	params := url.Values{"google": {"unavailable"}}
	if target != "" {
		params.Set("returnTo", target)
	}
	http.Redirect(w, r, h.RegistrationOrigin+"/#/signin?"+params.Encode(), http.StatusSeeOther)
}

func (h *Handler) startGoogle(w http.ResponseWriter, r *http.Request) {
	if !h.registrationRequest(w, r, "application/x-www-form-urlencoded") {
		return
	}
	if err := r.ParseForm(); err != nil {
		WriteError(w, domain.NewValidationError("Invalid Google sign-in request.", nil))
		return
	}
	for key, values := range r.PostForm {
		if len(values) != 1 || (key != "returnTo" && key != "role" && key != "inviteCode") {
			WriteError(w, domain.NewValidationError("Invalid Google sign-in request.", nil))
			return
		}
	}
	target := service.ApplicantReturn(r.PostForm.Get("returnTo"))
	location, browser, err := h.Registration.StartGoogle(r.Context(), target, r.PostForm.Get("role"), r.PostForm.Get("inviteCode"), service.RegistrationPeer(r.RemoteAddr))
	if err != nil {
		h.googleFailure(w, r, target)
		return
	}
	h.cookie(w, googleCookie, callbackPath, browser, 300)
	http.Redirect(w, r, location, http.StatusSeeOther)
}

func (h *Handler) googleCallback(w http.ResponseWriter, r *http.Request) {
	registrationHeaders(w)
	if h.RegistrationOrigin == "" {
		writeRegistrationError(w, service.ErrRegistrationUnavailable)
		return
	}
	query, err := url.ParseQuery(r.URL.RawQuery)
	if err != nil || len(query["state"]) != 1 || len(query["code"]) > 1 {
		h.googleFailure(w, r, "")
		return
	}
	code := query.Get("code")
	if query.Has("error") {
		code = ""
	}
	grant, target, err := h.Registration.CompleteGoogle(r.Context(), query.Get("state"), readCookie(r, googleCookie), code)
	if err != nil {
		h.googleFailure(w, r, target)
		return
	}
	h.cookie(w, googleCookie, callbackPath, "", -1)
	h.cookie(w, sessionCookie, sessionPath, grant, 60)
	http.Redirect(w, r, h.RegistrationOrigin+"/#/auth/google/complete", http.StatusSeeOther)
}

func (h *Handler) googleSession(w http.ResponseWriter, r *http.Request) {
	if !h.registrationRequest(w, r, "application/json") || !readEmptyRegistrationJSON(w, r) {
		return
	}
	session, err := h.Registration.GoogleSession(r.Context(), readCookie(r, sessionCookie))
	h.cookie(w, sessionCookie, sessionPath, "", -1)
	if err != nil {
		writeRegistrationError(w, err)
		return
	}
	WriteJSON(w, http.StatusOK, session)
}
