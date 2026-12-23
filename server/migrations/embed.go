package migrations

import _ "embed"

//go:embed 001_init.sql
var InitSQL string

//go:embed 002_applicant_registration.sql
var RegistrationSQL string

//go:embed 003_registration_roles.sql
var RegistrationRolesSQL string
