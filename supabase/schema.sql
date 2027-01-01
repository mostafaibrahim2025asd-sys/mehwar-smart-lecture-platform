-- ============================================================================
-- Mehwar (مِحور) - Smart Synchronized University Lecture Platform
-- Complete PostgreSQL / Supabase Schema with Row-Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE user_role AS ENUM ('lecturer', 'ta', 'student', 'admin');
CREATE TYPE course_mode AS ENUM ('recorded', 'collaborative');
CREATE TYPE lecture_status AS ENUM ('preparing', 'recording', 'processing', 'draft', 'published');
CREATE TYPE slide_event_type AS ENUM ('page_change', 'annotation', 'star_bookmark', 'live_pulse');

-- 1. Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  department TEXT DEFAULT 'علوم الحاسب',
  honor_code_accepted_at TIMESTAMPTZ,
  reputation_score INT NOT NULL DEFAULT 100,
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Courses Table
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  semester TEXT NOT NULL,
  lecturer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  ta_id UUID REFERENCES users(id) ON DELETE SET NULL,
  mode course_mode NOT NULL DEFAULT 'recorded',
  attendance_delay_hours INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Lectures Table
CREATE TABLE lectures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  lecture_number INT NOT NULL DEFAULT 1,
  file_url TEXT,
  audio_stream_url TEXT,
  audio_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  duration_sec INT NOT NULL DEFAULT 0,
  status lecture_status NOT NULL DEFAULT 'preparing',
  auto_publish_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Slide Events (Synchronized Timeline Core)
CREATE TABLE slide_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id UUID NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  timestamp_sec INT NOT NULL,
  page_number INT NOT NULL,
  event_type slide_event_type NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_slide_events_lecture_time ON slide_events(lecture_id, timestamp_sec);

-- 5. Lecture Reports (AI 3-Level Output + TA Diff Brief)
CREATE TABLE lecture_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id UUID UNIQUE NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  tldr_summary JSONB NOT NULL DEFAULT '[]'::jsonb,
  synced_sections_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  beyond_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ta_diff_brief TEXT NOT NULL DEFAULT '',
  version INT NOT NULL DEFAULT 1,
  is_edited_after_publish BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Questions & Answers (Slide-Linked, Anonymous to Peers/TA, Mapped for Admin)
CREATE TABLE questions_qna (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id UUID NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  page_number INT NOT NULL,
  timestamp_sec INT NOT NULL DEFAULT 0,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cluster_group_id TEXT,
  question_text TEXT NOT NULL,
  ai_suggested_answer TEXT,
  ta_answer TEXT,
  answered_by UUID REFERENCES users(id) ON DELETE SET NULL,
  contradiction_flag BOOLEAN NOT NULL DEFAULT FALSE,
  contradiction_reason TEXT,
  escalated_to_lecturer BOOLEAN NOT NULL DEFAULT FALSE,
  upvotes_count INT NOT NULL DEFAULT 1,
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_qna_lecture_page ON questions_qna(lecture_id, page_number);

-- 7. Attendance Logs & Quiz Attempts
CREATE TABLE attendance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id UUID NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pulse_score INT NOT NULL DEFAULT 0,
  UNIQUE(lecture_id, student_id)
);

CREATE TABLE quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id UUID NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  questions_json JSONB NOT NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  weak_timestamps_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Transparency & Integrity Audit Logs (Append-Only)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  actor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  diff_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- ============================================================================
-- Row-Level Security (RLS) Policies
-- ============================================================================
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions_qna ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Students only see published lectures; lecturers & TAs see drafts too
CREATE POLICY lectures_read_policy ON lectures
  FOR SELECT USING (
    status = 'published'
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role IN ('lecturer', 'ta', 'admin')
    )
  );

-- Audit logs are append-only: nobody can DELETE or UPDATE them
CREATE POLICY audit_logs_insert_only ON audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY audit_logs_read_policy ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role IN ('lecturer', 'admin')
    )
  );
