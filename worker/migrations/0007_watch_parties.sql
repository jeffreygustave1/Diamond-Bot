CREATE TABLE IF NOT EXISTS watch_parties (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  owner_user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  playback_position_seconds REAL NOT NULL DEFAULT 0,
  is_playing INTEGER NOT NULL DEFAULT 0 CHECK (is_playing IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS watch_party_members (
  party_id TEXT NOT NULL REFERENCES watch_parties(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (party_id, user_id)
);

CREATE INDEX IF NOT EXISTS watch_parties_owner_idx ON watch_parties(owner_user_id, created_at);
CREATE INDEX IF NOT EXISTS watch_party_members_user_idx ON watch_party_members(user_id, joined_at);
