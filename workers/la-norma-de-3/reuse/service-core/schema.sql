CREATE TABLE IF NOT EXISTS course_orders (
  commerce_order TEXT PRIMARY KEY,
  access_digest TEXT NOT NULL UNIQUE,
  flow_mode TEXT NOT NULL CHECK (flow_mode IN ('sandbox','production')),
  provider_token TEXT,
  flow_order INTEGER,
  checkout_url TEXT,
  status TEXT NOT NULL CHECK(status IN ('creating','pending','paid','rejected','cancelled','unavailable')),
  amount INTEGER NOT NULL CHECK (amount = 7990),
  currency TEXT NOT NULL CHECK (currency = 'CLP'),
  created_at INTEGER NOT NULL,
  provider_checked_at INTEGER,
  paid_at INTEGER,
  UNIQUE (flow_mode, provider_token),
  UNIQUE (flow_mode, flow_order)
);
CREATE TABLE IF NOT EXISTS course_limits (
  bucket TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS course_browser_session (commerce_order TEXT PRIMARY KEY REFERENCES course_orders(commerce_order) ON DELETE CASCADE,token_digest TEXT NOT NULL UNIQUE,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS course_browser_session_exp ON course_browser_session(expires_at);
