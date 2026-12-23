package config

import (
	"testing"

	"github.com/stretchr/testify/require"
)

func TestLoadExecutiveInvites(t *testing.T) {
	const code = "fixture-only-executive-invite-code"
	valid := loadExecutiveInvites(`{" Lead@Example.test ":"` + code + `"}`)
	require.Equal(t, map[string]string{"lead@example.test": code}, valid)
	for _, raw := range []string{
		`{`,
		`{"wrong":"` + code + `"}`,
		`{"lead@example.test":"short"}`,
		`{"lead@example.test":"` + code + `","other@example.test":"` + code + `"}`,
	} {
		require.Empty(t, loadExecutiveInvites(raw))
	}
}
