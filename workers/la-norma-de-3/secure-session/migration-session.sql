
CREATE TABLE IF NOT EXISTS course_browser_session (commerce_order TEXT PRIMARY KEY REFERENCES course_orders(commerce_order) ON DELETE CASCADE,token_digest TEXT NOT NULL UNIQUE,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS course_browser_session_exp ON course_browser_session(expires_at);
