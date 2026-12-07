-- ClubFlow PA4 PostgreSQL 17 Schema (idempotent)

CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE SEQUENCE IF NOT EXISTS seq_campaigns START WITH 2;
CREATE SEQUENCE IF NOT EXISTS seq_departments START WITH 3;
CREATE SEQUENCE IF NOT EXISTS seq_positions START WITH 3;
CREATE SEQUENCE IF NOT EXISTS seq_applications START WITH 7;

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    handle TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('executive', 'applicant', 'interviewer')),
    resource_id TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    club TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    opens_at TEXT,
    closes_at TEXT,
    instructions TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL CHECK (state IN ('Draft', 'Published')),
    is_discoverable BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departments (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_departments_campaign ON departments(campaign_id, sort_order);

CREATE TABLE IF NOT EXISTS positions (
    id TEXT PRIMARY KEY,
    department_id TEXT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    requirements TEXT NOT NULL DEFAULT '',
    quota INT,
    sort_order INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_positions_department ON positions(department_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_positions_campaign ON positions(campaign_id);

CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS room_availability (
    id BIGSERIAL PRIMARY KEY,
    room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    avail_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_room_avail_room ON room_availability(room_id);

CREATE TABLE IF NOT EXISTS interview_setups (
    campaign_id TEXT PRIMARY KEY REFERENCES campaigns(id) ON DELETE CASCADE,
    interview_date TEXT NOT NULL,
    duration_minutes INT NOT NULL CHECK (duration_minutes IN (15, 20, 30)),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS club_slots (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (campaign_id, id)
);

CREATE TABLE IF NOT EXISTS setup_rooms (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    room_id TEXT NOT NULL REFERENCES rooms(id),
    PRIMARY KEY (campaign_id, room_id)
);

CREATE TABLE IF NOT EXISTS setup_interviewers (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    interviewer_id TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (campaign_id, interviewer_id)
);

CREATE TABLE IF NOT EXISTS setup_interviewer_positions (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    interviewer_id TEXT NOT NULL,
    position_id TEXT NOT NULL REFERENCES positions(id) ON DELETE CASCADE,
    PRIMARY KEY (campaign_id, interviewer_id, position_id)
);

CREATE TABLE IF NOT EXISTS setup_interviewer_slots (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    interviewer_id TEXT NOT NULL,
    slot_id TEXT NOT NULL,
    PRIMARY KEY (campaign_id, interviewer_id, slot_id),
    FOREIGN KEY (campaign_id, slot_id) REFERENCES club_slots(campaign_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    position_id TEXT NOT NULL REFERENCES positions(id),
    applicant_user_id TEXT NOT NULL REFERENCES users(id),
    applicant_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    student_id TEXT NOT NULL DEFAULT '',
    student_email TEXT NOT NULL DEFAULT '',
    statement TEXT NOT NULL DEFAULT '',
    screening_status TEXT NOT NULL CHECK (screening_status IN ('SUBMITTED', 'SHORTLISTED', 'REJECTED')),
    submitted_at TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (campaign_id, position_id, applicant_user_id)
);
CREATE INDEX IF NOT EXISTS idx_applications_campaign ON applications(campaign_id);
CREATE INDEX IF NOT EXISTS idx_applications_owner ON applications(applicant_user_id);

CREATE TABLE IF NOT EXISTS application_slots (
    application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    slot_id TEXT NOT NULL,
    PRIMARY KEY (application_id, slot_id)
);

CREATE TABLE IF NOT EXISTS cv_files (
    application_id TEXT PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
    storage_key TEXT NOT NULL,
    original_name TEXT NOT NULL DEFAULT 'cv.pdf',
    mime_type TEXT NOT NULL DEFAULT 'application/pdf',
    size_bytes BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS screening_notes (
    application_id TEXT PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
    note TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedules (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL UNIQUE REFERENCES campaigns(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('DRAFT', 'CONFIRMED')),
    revision INT NOT NULL DEFAULT 1,
    stale BOOLEAN NOT NULL DEFAULT FALSE,
    schedule_date TEXT NOT NULL,
    window_start TEXT NOT NULL,
    window_end TEXT NOT NULL,
    duration_minutes INT NOT NULL CHECK (duration_minutes IN (15, 20, 30)),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedule_assignments (
    id TEXT PRIMARY KEY,
    schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    application_id TEXT NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    interviewer_id TEXT,
    room_id TEXT REFERENCES rooms(id),
    assign_date TEXT NOT NULL,
    start_time TEXT,
    end_time TEXT,
    status TEXT NOT NULL CHECK (status IN ('PROPOSED', 'UNASSIGNED', 'CONFLICT', 'CONFIRMED')),
    reason TEXT,
    generation_reason TEXT,
    sort_order INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_assignments_schedule ON schedule_assignments(schedule_id, sort_order);

CREATE TABLE IF NOT EXISTS assessments (
    id TEXT PRIMARY KEY,
    assignment_id TEXT NOT NULL UNIQUE REFERENCES schedule_assignments(id) ON DELETE CASCADE,
    application_id TEXT NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    interviewer_id TEXT NOT NULL,
    feedback TEXT NOT NULL,
    submitted_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS results (
    application_id TEXT PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('PASS', 'FAIL')),
    published_at TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    applicant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id TEXT NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    position_id TEXT NOT NULL,
    decision TEXT NOT NULL CHECK (decision IN ('PASS', 'FAIL')),
    published_at TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(applicant_user_id, created_at DESC);
