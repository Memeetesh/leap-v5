CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,            -- pass number, LEAP-001
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT, roll TEXT, year TEXT, branch TEXT, lang TEXT, level TEXT, handle TEXT, hackerrank TEXT,
  created_at INTEGER NOT NULL        -- ms epoch
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  day INTEGER NOT NULL,
  kind TEXT NOT NULL,                -- 'submit' | 'run' (runs keep no code, only for rate limiting)
  lang TEXT NOT NULL,
  code TEXT NOT NULL,
  verdict TEXT NOT NULL,             -- AC WA TLE RE CE IE PENDING
  passed INTEGER, total INTEGER, time_ms INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sub_user ON submissions(user_id, id);
CREATE INDEX IF NOT EXISTS sub_ac ON submissions(verdict, kind, user_id, day);
CREATE INDEX IF NOT EXISTS sub_time ON submissions(created_at);   -- admin: last 24 h without a full scan

-- lesson reads and hint opens (for the "no hints" bonus and so hints stay open on every device)
CREATE TABLE IF NOT EXISTS events (
  user_id INTEGER NOT NULL REFERENCES users(id),
  day INTEGER NOT NULL,
  kind TEXT NOT NULL,                -- 'lesson' | 'hint1' | 'hint2' | 'hint3'
  at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day, kind)
);

-- one row per person per solved day (written on the first Accepted); points, badges and the board read this
CREATE TABLE IF NOT EXISTS solves (
  user_id INTEGER NOT NULL REFERENCES users(id),
  day INTEGER NOT NULL,
  at INTEGER NOT NULL,               -- first Accepted, ms epoch
  lang TEXT NOT NULL,
  first_try INTEGER NOT NULL,        -- 1 if the first submission that day was Accepted
  hinted INTEGER NOT NULL,           -- 1 if a hint was opened before solving
  PRIMARY KEY (user_id, day)
);
-- backfill from submissions made before this table existed (no-op when already filled)
INSERT OR IGNORE INTO solves (user_id, day, at, lang, first_try, hinted)
  SELECT user_id, day, MIN(created_at), MIN(lang), 0, 0 FROM submissions WHERE kind = 'submit' AND verdict = 'AC' GROUP BY user_id, day;
CREATE INDEX IF NOT EXISTS ev_kind ON events(kind, user_id, day); -- leaderboard: lesson counts without a full scan
