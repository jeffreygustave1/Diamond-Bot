-- Shareable community invitations.
CREATE TABLE IF NOT EXISTS community_invites (
  id TEXT PRIMARY KEY NOT NULL,
  token TEXT NOT NULL UNIQUE,
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS community_invites_community_idx ON community_invites(community_id);
CREATE INDEX IF NOT EXISTS community_invites_token_idx ON community_invites(token);
