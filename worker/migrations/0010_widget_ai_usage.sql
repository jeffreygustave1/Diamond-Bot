CREATE TABLE IF NOT EXISTS bot_widget_ai_usage (
  usage_date TEXT PRIMARY KEY NOT NULL,
  reserved_neurons INTEGER NOT NULL DEFAULT 0
);
