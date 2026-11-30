CREATE TABLE IF NOT EXISTS bot_widget_conversations (
  id TEXT PRIMARY KEY NOT NULL,
  site_id TEXT NOT NULL REFERENCES bot_sites(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bot_widget_conversations_site_idx
  ON bot_widget_conversations(site_id, created_at);

CREATE TABLE IF NOT EXISTS bot_widget_messages (
  id TEXT PRIMARY KEY NOT NULL,
  conversation_id TEXT NOT NULL REFERENCES bot_widget_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('visitor', 'assistant')),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bot_widget_messages_conversation_idx
  ON bot_widget_messages(conversation_id, created_at);

CREATE TABLE IF NOT EXISTS bot_widget_rate_limits (
  site_id TEXT NOT NULL REFERENCES bot_sites(id) ON DELETE CASCADE,
  visitor_hash TEXT NOT NULL,
  usage_date TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, visitor_hash, usage_date)
);
