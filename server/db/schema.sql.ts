export const CATALOG_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS ingredients (
  id TEXT PRIMARY KEY NOT NULL,
  exposure TEXT NOT NULL CHECK (exposure IN ('public', 'candidate')),
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY NOT NULL,
  exposure TEXT NOT NULL CHECK (exposure IN ('public', 'candidate')),
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'researched', 'reviewed', 'verified', 'published')),
  exposure TEXT NOT NULL CHECK (exposure IN ('public', 'candidate')),
  content_digest TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS publication_entries (
  recipe_id TEXT PRIMARY KEY NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  recipe_content_digest TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  published_at TEXT NOT NULL,
  revoked_at TEXT,
  entry_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS editorial_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL CHECK (action IN ('seed_bootstrap', 'source_attached', 'recipe_published', 'recipe_revoked')),
  recipe_id TEXT,
  actor TEXT NOT NULL,
  detail_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recipes_exposure_status ON recipes(exposure, status);
CREATE INDEX IF NOT EXISTS idx_ingredients_exposure ON ingredients(exposure);
CREATE INDEX IF NOT EXISTS idx_publication_revoked ON publication_entries(revoked);
`;
