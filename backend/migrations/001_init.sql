-- SentinelQA schema. Idempotent: safe to run on every startup.

CREATE TABLE IF NOT EXISTS users (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email       text NOT NULL UNIQUE,          -- always stored lower-cased
    name        text NOT NULL,
    password    text NOT NULL,                 -- bcrypt hash
    role        text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_runs (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "timestamp"       timestamptz NOT NULL DEFAULT now(),
    user_story        text NOT NULL DEFAULT '',
    code_changes      text NOT NULL DEFAULT '',
    risk_score        integer NOT NULL,
    priority          text NOT NULL DEFAULT 'Medium',
    test_cases        jsonb NOT NULL DEFAULT '[]',
    edge_cases        jsonb NOT NULL DEFAULT '[]',
    negative_cases    jsonb NOT NULL DEFAULT '[]',
    recommendations   jsonb NOT NULL DEFAULT '[]',
    impacted_modules  jsonb NOT NULL DEFAULT '[]',
    bug_predictions   jsonb NOT NULL DEFAULT '[]',
    ai_explanation    text NOT NULL DEFAULT ''
);

-- History page: a user's runs, newest first
CREATE INDEX IF NOT EXISTS test_runs_user_ts_idx ON test_runs (user_id, "timestamp" DESC);
-- Self-learning: most recent runs across all users
CREATE INDEX IF NOT EXISTS test_runs_ts_idx ON test_runs ("timestamp" DESC);
