CREATE TABLE IF NOT EXISTS enquiry_mail (
 id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, rate_key TEXT NOT NULL, created_at INTEGER NOT NULL,
 payload TEXT NOT NULL, team_sent INTEGER NOT NULL DEFAULT 0, customer_sent INTEGER NOT NULL DEFAULT 0,
 attempts INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0, next_attempt INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS enquiry_mail_rate ON enquiry_mail(rate_key, created_at);
CREATE INDEX IF NOT EXISTS enquiry_mail_pending ON enquiry_mail(next_attempt, lease_until);
CREATE TABLE IF NOT EXISTS enquiry_rate (rate_key TEXT PRIMARY KEY, hits INTEGER NOT NULL, created_at INTEGER NOT NULL);
