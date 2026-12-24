-- Where garnish reaches a model, and with what key: set in Settings › AI, in
-- place of the AI_PROVIDER, AI_API_KEY and AI_BASE_URL environment variables,
-- which are no longer read. A deployment that set them enters the key once in
-- Settings › AI after this migration; until then the AI is off.
--
-- One row, or none: no row is no AI. The key is kept as itself, not a hash,
-- because garnish has to send it to the provider. Settings never shows it
-- back, only its last four characters.
--
-- Not the household's data but this server's configuration, and a secret: a
-- backup leaves it out, so a backup file never carries the key, and a restore
-- leaves it as it is.

CREATE TABLE ai_connection (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  base_url   TEXT NOT NULL,
  api_key    TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
