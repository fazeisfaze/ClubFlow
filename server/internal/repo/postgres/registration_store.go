package postgres

import (
	"context"
	"crypto/subtle"
	"errors"
	"slices"
	"time"

	"clubflow/server/internal/domain"
	"github.com/jackc/pgx/v5"
)

type EmailAttempt struct {
	Email, Name, PasswordHash, ReturnTo, Role string
}

func (s *Store) CleanupRegistration(ctx context.Context, now time.Time) error {
	_, err := s.Pool.Exec(ctx, `
		WITH expired_email AS (DELETE FROM email_registration_attempts WHERE expires_at <= $1),
		     expired_google AS (DELETE FROM google_auth_attempts WHERE expires_at <= $1),
		     expired_grants AS (DELETE FROM auth_session_grants WHERE expires_at <= $1)
		DELETE FROM auth_rate_limits WHERE bucket < $2`, now, now.Add(-30*time.Minute))
	return err
}

func (s *Store) TakeAuthLimit(ctx context.Context, key []byte, bucket time.Time, limit int) (bool, error) {
	tag, err := s.Pool.Exec(ctx, `
		INSERT INTO auth_rate_limits VALUES ($1,$2,1)
		ON CONFLICT (key,bucket) DO UPDATE SET attempts = auth_rate_limits.attempts + 1
		WHERE auth_rate_limits.attempts < $3`, key, bucket, limit)
	return tag.RowsAffected() == 1, err
}

func (s *Store) PutEmailAttempt(ctx context.Context, key, code []byte, a EmailAttempt, now time.Time) error {
	_, err := s.Pool.Exec(ctx, `
		INSERT INTO email_registration_attempts
		(key,email,name,password_hash,return_to,code_digest,sent_at,expires_at,role)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, key, a.Email, a.Name, a.PasswordHash, a.ReturnTo, code, now, now.Add(10*time.Minute), a.Role)
	return err
}

func (s *Store) PendingEmail(ctx context.Context, key []byte, now time.Time) (string, error) {
	var email string
	err := s.Pool.QueryRow(ctx, `SELECT email FROM email_registration_attempts
		WHERE key=$1 AND expires_at>$2 AND failures<5`, key, now).Scan(&email)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil
	}
	return email, err
}

func (s *Store) ResendEmailCode(ctx context.Context, key, code []byte, now time.Time) (bool, error) {
	tag, err := s.Pool.Exec(ctx, `UPDATE email_registration_attempts
		SET code_digest=$2,sent_at=$3,expires_at=$4
		WHERE key=$1 AND expires_at>$3 AND failures<5 AND sent_at<=$5`,
		key, code, now, now.Add(10*time.Minute), now.Add(-time.Minute))
	return tag.RowsAffected() == 1, err
}

func insertRegisteredUser(ctx context.Context, tx pgx.Tx, user domain.User, password any, now time.Time) (bool, error) {
	tag, err := tx.Exec(ctx, `
		INSERT INTO users (id,handle,email,password_hash,name,role,email_verified_at)
		SELECT $1,$2,$3,$4,$5,$6,$7
		WHERE $6 IN ('applicant','executive') AND NOT EXISTS (SELECT 1 FROM users WHERE lower(handle)=lower($3))
		ON CONFLICT DO NOTHING`, user.ID, user.Handle, user.Email, password, user.Name, user.Role, now)
	return tag.RowsAffected() == 1, err
}

func (s *Store) VerifyEmailAttempt(ctx context.Context, key, code []byte, userID string, executiveEmails []string, now time.Time) (domain.User, string, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return domain.User{}, "", err
	}
	defer tx.Rollback(ctx)
	var a EmailAttempt
	var digest []byte
	err = tx.QueryRow(ctx, `SELECT email,name,password_hash,return_to,code_digest,role
		FROM email_registration_attempts WHERE key=$1 AND expires_at>$2 AND failures<5 FOR UPDATE`, key, now).
		Scan(&a.Email, &a.Name, &a.PasswordHash, &a.ReturnTo, &digest, &a.Role)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.User{}, "", nil
	}
	if err != nil {
		return domain.User{}, "", err
	}
	if subtle.ConstantTimeCompare(code, digest) != 1 {
		if _, err := tx.Exec(ctx, `UPDATE email_registration_attempts SET failures=failures+1 WHERE key=$1`, key); err != nil {
			return domain.User{}, "", err
		}
		return domain.User{}, "", tx.Commit(ctx)
	}
	if _, err := tx.Exec(ctx, `DELETE FROM email_registration_attempts WHERE key=$1`, key); err != nil {
		return domain.User{}, "", err
	}
	if a.Role == "executive" && !slices.Contains(executiveEmails, a.Email) {
		return domain.User{}, "", tx.Commit(ctx)
	}
	user := domain.User{ID: userID, Handle: userID, Email: a.Email, Name: a.Name, Role: a.Role}
	inserted, err := insertRegisteredUser(ctx, tx, user, a.PasswordHash, now)
	if err != nil {
		return domain.User{}, "", err
	}
	if !inserted {
		return domain.User{}, "", tx.Commit(ctx)
	}
	return user, a.ReturnTo, tx.Commit(ctx)
}

type GoogleAttempt struct {
	Nonce, Verifier, ReturnTo, ExecutiveEmail string
}

func (s *Store) PutGoogleAttempt(ctx context.Context, state, browser []byte, a GoogleAttempt, expires time.Time) error {
	_, err := s.Pool.Exec(ctx, `INSERT INTO google_auth_attempts
		(state,browser,nonce,verifier,return_to,expires_at,executive_email) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
		state, browser, a.Nonce, a.Verifier, a.ReturnTo, expires, a.ExecutiveEmail)
	return err
}

func (s *Store) TakeGoogleAttempt(ctx context.Context, state, browser []byte, now time.Time) (GoogleAttempt, error) {
	var a GoogleAttempt
	err := s.Pool.QueryRow(ctx, `DELETE FROM google_auth_attempts WHERE state=$1 AND browser=$2 AND expires_at>$3
		RETURNING nonce,verifier,return_to,executive_email`, state, browser, now).
		Scan(&a.Nonce, &a.Verifier, &a.ReturnTo, &a.ExecutiveEmail)
	if errors.Is(err, pgx.ErrNoRows) {
		return a, nil
	}
	return a, err
}

func (s *Store) CompleteGoogleIdentity(ctx context.Context, issuer, subject string, candidate domain.User, grant []byte, returnTo string, now time.Time) (bool, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return false, err
	}
	defer tx.Rollback(ctx)
	// Serialize the lookup and optional first insert across OAuth callbacks.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(420003)`); err != nil {
		return false, err
	}
	var userID string
	err = tx.QueryRow(ctx, `SELECT u.id FROM user_identities i JOIN users u ON u.id=i.user_id
		WHERE issuer=$1 AND subject=$2 AND u.role IN ('applicant','executive')`, issuer, subject).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		if candidate.ID == "" {
			return false, nil
		}
		inserted, err := insertRegisteredUser(ctx, tx, candidate, nil, now)
		if err != nil || !inserted {
			return false, err
		}
		userID = candidate.ID
		if _, err := tx.Exec(ctx, `INSERT INTO user_identities VALUES ($1,$2,$3)`, issuer, subject, userID); err != nil {
			return false, err
		}
	} else if err != nil {
		return false, err
	}
	_, err = tx.Exec(ctx, `INSERT INTO auth_session_grants VALUES ($1,$2,$3,$4)`, grant, userID, returnTo, now.Add(time.Minute))
	if err != nil {
		return false, err
	}
	return true, tx.Commit(ctx)
}

func (s *Store) TakeAuthGrant(ctx context.Context, key []byte, now time.Time) (domain.User, string, error) {
	var user domain.User
	var returnTo string
	err := s.Pool.QueryRow(ctx, `DELETE FROM auth_session_grants g USING users u
		WHERE g.key=$1 AND g.expires_at>$2 AND g.user_id=u.id AND u.role IN ('applicant','executive')
		RETURNING u.id,u.name,u.role,u.resource_id,g.return_to`, key, now).
		Scan(&user.ID, &user.Name, &user.Role, &user.ResourceID, &returnTo)
	if errors.Is(err, pgx.ErrNoRows) {
		return user, "", nil
	}
	return user, returnTo, err
}
