-- AI Canvas: Initial Database Schema with pgvector and Row Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    education_level TEXT DEFAULT 'secondary_basic',
    tutor_style TEXT DEFAULT 'socratic',
    live_sensitivity TEXT DEFAULT 'balanced',
    onboarding_completed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view and update own profile"
    ON profiles FOR ALL
    USING (auth.uid() = id);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Bez tytułu',
    category TEXT DEFAULT 'math',
    canvas_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    thumbnail_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own projects"
    ON projects FOR ALL
    USING (auth.uid() = user_id);

-- 3. Project Sessions Table
CREATE TABLE IF NOT EXISTS project_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    task_goal TEXT,
    status TEXT DEFAULT 'in_progress',
    started_at TIMESTAMPTZ DEFAULT now(),
    ended_at TIMESTAMPTZ
);

ALTER TABLE project_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own sessions"
    ON project_sessions FOR ALL
    USING (auth.uid() = user_id);

-- 4. Educational Steps Table
CREATE TABLE IF NOT EXISTS educational_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES project_sessions(id) ON DELETE CASCADE,
    step_order INT NOT NULL,
    latex TEXT,
    text_content TEXT,
    detected_intent TEXT,
    operation TEXT,
    confidence FLOAT DEFAULT 1.0,
    bbox JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE educational_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own educational steps"
    ON educational_steps FOR ALL
    USING (
        session_id IN (SELECT id FROM project_sessions WHERE user_id = auth.uid())
    );

-- 5. Detected Errors Table
CREATE TABLE IF NOT EXISTS detected_errors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    step_id UUID REFERENCES educational_steps(id) ON DELETE CASCADE,
    error_concept TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'hint',
    short_hint TEXT,
    verified_by TEXT NOT NULL,
    resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE detected_errors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own detected errors"
    ON detected_errors FOR ALL
    USING (
        step_id IN (
            SELECT es.id FROM educational_steps es
            JOIN project_sessions ps ON es.session_id = ps.id
            WHERE ps.user_id = auth.uid()
        )
    );

-- 6. Longterm Student Memory Table (pgvector)
CREATE TABLE IF NOT EXISTS student_longterm_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    concept TEXT NOT NULL,
    memory_type TEXT NOT NULL,
    description TEXT NOT NULL,
    occurrence_count INT DEFAULT 1,
    embedding vector(1536),
    last_detected_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE student_longterm_memory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own longterm memory"
    ON student_longterm_memory FOR ALL
    USING (auth.uid() = user_id);

-- 7. Chat Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    session_id UUID REFERENCES project_sessions(id) ON DELETE SET NULL,
    sender TEXT NOT NULL,
    content TEXT NOT NULL,
    referenced_step_ids UUID[],
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chat messages"
    ON chat_messages FOR ALL
    USING (
        project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
    );
