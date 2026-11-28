CREATE TABLE IF NOT EXISTS voice_rooms (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  owner_user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS voice_rooms_owner_idx ON voice_rooms(owner_user_id);
CREATE TABLE IF NOT EXISTS voice_room_members (
  room_id TEXT NOT NULL REFERENCES voice_rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),\n  last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (room_id, user_id)
);
CREATE INDEX IF NOT EXISTS voice_room_members_user_idx ON voice_room_members(user_id);
CREATE TABLE IF NOT EXISTS voice_signals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT NOT NULL REFERENCES voice_rooms(id) ON DELETE CASCADE,
  sender_user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  recipient_user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice')),
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS voice_signals_recipient_cursor_idx ON voice_signals(room_id, recipient_user_id, id);
