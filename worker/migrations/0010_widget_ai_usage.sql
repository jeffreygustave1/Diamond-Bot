CREATE TABLE IF NOT EXISTS bot_widget_ai_usage (
  site_id TEXT NOT NULL REFERENCES bot_sites(id) ON DELETE CASCADE,
  usage_date TEXT NOT NULL,
  reserved_neurons INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, usage_date)
);
