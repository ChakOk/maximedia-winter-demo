PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  daily_limit INTEGER NOT NULL CHECK (daily_limit > 0),
  secret TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS rounds (
  owner TEXT NOT NULL,
  day INTEGER NOT NULL,
  progress TEXT NOT NULL CHECK (json_valid(progress)),
  PRIMARY KEY (owner, day)
) STRICT;

CREATE TABLE IF NOT EXISTS gifts (
  owner TEXT NOT NULL,
  day INTEGER NOT NULL,
  awarded_at INTEGER NOT NULL,
  wish TEXT,
  ip_key TEXT,
  code_hash TEXT UNIQUE,
  redeemed_at INTEGER,
  PRIMARY KEY (owner, day),
  FOREIGN KEY (owner, day) REFERENCES rounds(owner, day),
  CHECK (
    (wish IS NOT NULL AND code_hash IS NULL AND ip_key IS NULL AND redeemed_at IS NULL)
    OR (wish IS NULL AND code_hash IS NOT NULL AND ip_key IS NOT NULL)
  )
) STRICT;

CREATE INDEX IF NOT EXISTS awards_by_day ON gifts(day) WHERE code_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS awards_by_ip ON gifts(ip_key, day) WHERE ip_key IS NOT NULL;
