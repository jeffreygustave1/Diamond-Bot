-- User-owned music library and playlists. Audio is streamed from user-supplied HTTPS sources.
CREATE TABLE IF NOT EXISTS music_tracks (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  artist TEXT NOT NULL DEFAULT '' CHECK (length(artist) <= 100),
  audio_url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS music_tracks_user_created_idx ON music_tracks(user_id, created_at);
CREATE TABLE IF NOT EXISTS music_playlists (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS music_playlists_user_created_idx ON music_playlists(user_id, created_at);
CREATE TABLE IF NOT EXISTS music_playlist_tracks (
  playlist_id TEXT NOT NULL REFERENCES music_playlists(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES music_tracks(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  added_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (playlist_id, track_id)
);
CREATE INDEX IF NOT EXISTS music_playlist_tracks_order_idx ON music_playlist_tracks(playlist_id, position, added_at);
