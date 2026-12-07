CREATE TABLE accounts (
  id TEXT PRIMARY KEY, first TEXT NOT NULL, last TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL, password_hash TEXT NOT NULL, salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'admin')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)), created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX initial_administrator ON accounts (role) WHERE role = 'admin';
--> statement-breakpoint
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX sessions_account ON sessions(account_id);
--> statement-breakpoint
CREATE TABLE auth_limits (scope TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE content (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, published TEXT, draft TEXT,
  revision INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX content_by_kind ON content(kind);
--> statement-breakpoint
CREATE TABLE completions (
  account_id TEXT NOT NULL REFERENCES accounts(id), module_id TEXT NOT NULL,
  title TEXT NOT NULL, completed_at INTEGER NOT NULL, PRIMARY KEY (account_id, module_id)
);
--> statement-breakpoint
CREATE TABLE attempts (
  id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), quiz_id TEXT NOT NULL,
  title TEXT NOT NULL, attempt_no INTEGER NOT NULL, score INTEGER NOT NULL,
  feedback TEXT NOT NULL, submitted_at INTEGER NOT NULL,
  UNIQUE (account_id, quiz_id, attempt_no)
);
--> statement-breakpoint
CREATE INDEX attempts_by_account ON attempts(account_id, submitted_at);
--> statement-breakpoint
CREATE TABLE practice_results (
  id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
  scenario_id TEXT NOT NULL, result TEXT NOT NULL, submitted_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX practice_by_account ON practice_results(account_id, submitted_at);
--> statement-breakpoint
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT, account_id TEXT NOT NULL REFERENCES accounts(id),
  type TEXT NOT NULL CHECK(type IN ('Email', 'Website', 'Text Message', 'Other')),
  details TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Pending review'
    CHECK(status IN ('Pending review', 'Under review', 'Reviewed')),
  note TEXT NOT NULL DEFAULT '', note_at INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX reports_by_account ON reports(account_id, id);
