CREATE TABLE demo_attempts (
  id TEXT PRIMARY KEY NOT NULL,
  viewer_hash TEXT NOT NULL,
  scenario_id TEXT NOT NULL,
  choice TEXT NOT NULL CHECK (choice IN ('Phishing', 'Legitimate')),
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX demo_attempts_by_viewer ON demo_attempts(viewer_hash, created_at DESC);
--> statement-breakpoint
CREATE INDEX demo_attempts_by_age ON demo_attempts(created_at);
