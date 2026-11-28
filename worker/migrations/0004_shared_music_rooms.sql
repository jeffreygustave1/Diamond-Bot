CREATE TABLE IF NOT EXISTS music_rooms (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  owner_user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  current_track_id TEXT NOT NULL REFERENCES music_tracks(id) ON DELETE CASCADE,
  playback_position_seconds REAL NOT NULL DEFAULT 0,
  is_playing INTEGER NOT NULL DEFAULT 0 CHECK (is_playing IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS music_rooms_owner_created_idx ON music_rooms(owner_user_id, created_at);
CREATE TABLE IF NOT EXISTS music_room_members (
  room_id TEXT NOT NULL REFERENCES music_rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (room_id, user_id)
);
CREATE INDEX IF NOT EXISTS music_room_members_user_idx ON music_room_members(user_id, joined_at);
