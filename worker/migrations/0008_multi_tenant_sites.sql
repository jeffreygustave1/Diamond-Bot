-- Multi-tenant website installations. Public keys are lookup identifiers only;
-- store their SHA-256 digests and reveal the raw key only when created/rotated.
CREATE TABLE IF NOT EXISTS bot_sites (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  origin TEXT NOT NULL,
  public_key_hash TEXT NOT NULL UNIQUE,
  public_key_prefix TEXT NOT NULL,
  welcome_message TEXT NOT NULL DEFAULT 'Hi! How can I help?',
  theme_color TEXT NOT NULL DEFAULT '#2563eb',
  is_enabled INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bot_sites_owner_idx ON bot_sites(owner_id, created_at);
CREATE INDEX IF NOT EXISTS bot_sites_origin_idx ON bot_sites(origin);

-- Daily counters are separated by tenant; no cross-site aggregate is exposed.
CREATE TABLE IF NOT EXISTS bot_site_usage (
  site_id TEXT NOT NULL REFERENCES bot_sites(id) ON DELETE CASCADE,
  usage_date TEXT NOT NULL,
  widget_config_requests INTEGER NOT NULL DEFAULT 0,
  visitor_messages INTEGER NOT NULL DEFAULT 0,
  assistant_replies INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, usage_date)
);
