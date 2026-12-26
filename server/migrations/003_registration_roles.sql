ALTER TABLE email_registration_attempts
    ADD COLUMN role text NOT NULL DEFAULT 'applicant'
    CHECK (role IN ('applicant', 'executive'));

ALTER TABLE google_auth_attempts
    ADD COLUMN executive_email text NOT NULL DEFAULT '';
