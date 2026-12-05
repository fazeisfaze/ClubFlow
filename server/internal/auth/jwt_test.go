package auth_test

import (
	"testing"
	"time"

	"clubflow/server/internal/auth"
	"github.com/stretchr/testify/require"
)

func TestTokenManager_SignAndVerify(t *testing.T) {
	tm, err := auth.NewTokenManager("super-test-secret-for-unit-tests", time.Hour)
	require.NoError(t, err)

	tok, err := tm.Sign(auth.Claims{Sub: "u-studenta", Role: "applicant", Name: "An Nguyễn", ResourceID: "applicant-an"})
	require.NoError(t, err)

	got, err := tm.Verify(tok)
	require.NoError(t, err)
	require.Equal(t, "u-studenta", got.Sub)
	require.Equal(t, "applicant", got.Role)
	require.Equal(t, "applicant-an", got.ResourceID)

	// Tampered signature must fail
	_, err = tm.Verify(tok + "x")
	require.ErrorIs(t, err, auth.ErrInvalidToken)

	// Wrong secret must fail
	other, err := auth.NewTokenManager("different-secret-value", time.Hour)
	require.NoError(t, err)
	_, err = other.Verify(tok)
	require.ErrorIs(t, err, auth.ErrInvalidToken)

	// Expired token must fail
	expired, err := tm.Sign(auth.Claims{Sub: "u-exec", Role: "executive", Exp: time.Now().Add(-time.Minute).Unix()})
	require.NoError(t, err)
	_, err = tm.Verify(expired)
	require.ErrorIs(t, err, auth.ErrInvalidToken)
}

func TestTokenManager_RejectsEmptySecret(t *testing.T) {
	_, err := auth.NewTokenManager("", time.Hour)
	require.Error(t, err)
}

func TestPasswordHash(t *testing.T) {
	hash, err := auth.HashPassword("studenta-demo")
	require.NoError(t, err)
	require.NotEqual(t, "studenta-demo", hash)
	require.True(t, auth.CheckPassword(hash, "studenta-demo"))
	require.False(t, auth.CheckPassword(hash, "wrong-password"))
}
