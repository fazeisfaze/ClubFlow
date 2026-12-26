package service

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
)

func TestExecutiveInvitationIsBoundToEmail(t *testing.T) {
	const invite = "fixture-invite-code-32-characters"
	r := &Registration{ExecutiveInvites: map[string]string{"leader@example.test": invite}}
	role, email, err := r.authorizeRole("executive", invite, "leader@example.test")
	require.NoError(t, err)
	require.Equal(t, "executive", role)
	require.Equal(t, "leader@example.test", email)
	_, _, err = r.authorizeRole("executive", invite, "another@example.test")
	require.Error(t, err)
	_, _, err = r.authorizeRole("executive", "", "leader@example.test")
	require.Error(t, err)
	_, _, err = r.authorizeRole("interviewer", invite, "leader@example.test")
	require.Error(t, err)
	role, _, err = r.authorizeRole("", "", "")
	require.NoError(t, err)
	require.Equal(t, "applicant", role)
}

func TestRegistrationInputAndReturn(t *testing.T) {
	in, err := validateRegistration(RegistrationInput{Name: " New Applicant ", Email: " Student@EXAMPLE.test ", Password: "a long password for tests", ReturnTo: "/apply?campaignId=camp-2&positionId=pos-3"})
	require.NoError(t, err)
	require.Equal(t, "student@example.test", in.Email)
	require.Equal(t, "New Applicant", in.Name)
	require.Equal(t, "/apply?campaignId=camp-2&positionId=pos-3", in.ReturnTo)
	for _, target := range []string{"//example.test", "https://example.test", "/pa3/review", "/apply?returnTo=//example.test", "/apply?positionId=x&positionId=y", "/apply?campaignId=..&positionId=x"} {
		require.Empty(t, ApplicantReturn(target))
	}
	for _, password := range []string{"short", strings.Repeat("ế", 25)} {
		_, err := validateRegistration(RegistrationInput{Name: in.Name, Email: in.Email, Password: password})
		require.Error(t, err)
	}
}
