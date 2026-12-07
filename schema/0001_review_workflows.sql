CREATE TABLE module_section_reviews (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  section TEXT NOT NULL CHECK (section IN ('lesson', 'example')),
  content_hash TEXT NOT NULL,
  PRIMARY KEY (account_id, module_id, section)
);
--> statement-breakpoint
CREATE TABLE scan_results (
  id TEXT NOT NULL UNIQUE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('email', 'url')),
  result TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (account_id, kind)
);
