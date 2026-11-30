-- Allow website owners to reply in visitor conversations.
-- Rebuild the message table because SQLite cannot alter an existing CHECK constraint.
CREATE TABLE bot_widget_messages_new (
  id TEXT PRIMARY KEY NOT NULL,
  conversation_id TEXT NOT NULL REFERENCES bot_widget_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('visitor', 'assistant', 'owner')),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO bot_widget_messages_new (id, conversation_id, role, body, created_at)
SELECT id, conversation_id, role, body, created_at
FROM bot_widget_messages;

DROP TABLE bot_widget_messages;

ALTER TABLE bot_widget_messages_new RENAME TO bot_widget_messages;

CREATE INDEX bot_widget_messages_conversation_idx
  ON bot_widget_messages(conversation_id, created_at);
