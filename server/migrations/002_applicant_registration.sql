DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE email <> btrim(email))
       OR EXISTS (SELECT 1 FROM users GROUP BY lower(email) HAVING count(*) > 1)
       OR EXISTS (SELECT 1 FROM users GROUP BY lower(handle) HAVING count(*) > 1)
       OR EXISTS (
           SELECT 1 FROM users a JOIN users b ON lower(a.email) = lower(b.handle)
           WHERE a.id <> b.id
       ) THEN
        RAISE EXCEPTION 'Resolve legacy account identifier conflicts before enabling registration';
    END IF;
END $$;

CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN email_verified_at timestamptz;

CREATE TABLE user_identities (
    issuer text NOT NULL,
    subject text NOT NULL,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (issuer, subject),
    UNIQUE (user_id, issuer)
);

CREATE TABLE email_registration_attempts (
    key bytea PRIMARY KEY,
    email text NOT NULL,
    name text NOT NULL,
    password_hash text NOT NULL,
    return_to text NOT NULL,
    code_digest bytea NOT NULL,
    failures int NOT NULL DEFAULT 0,
    sent_at timestamptz NOT NULL,
    expires_at timestamptz NOT NULL
);

CREATE TABLE google_auth_attempts (
    state bytea PRIMARY KEY,
    browser bytea NOT NULL,
    nonce text NOT NULL,
    verifier text NOT NULL,
    return_to text NOT NULL,
    expires_at timestamptz NOT NULL
);

CREATE TABLE auth_session_grants (
    key bytea PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    return_to text NOT NULL,
    expires_at timestamptz NOT NULL
);

CREATE TABLE auth_rate_limits (
    key bytea NOT NULL,
    bucket timestamptz NOT NULL,
    attempts int NOT NULL,
    PRIMARY KEY (key, bucket)
);
