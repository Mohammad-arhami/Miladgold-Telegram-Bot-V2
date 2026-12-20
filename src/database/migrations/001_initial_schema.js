
function up(db) {
  db.exec(`
    CREATE TABLE users (
      telegram_id TEXT PRIMARY KEY,
      username TEXT,
      first_name TEXT,
      last_name TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE admins (
      telegram_id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (
        role IN ('owner', 'finance', 'support')
      ),
      added_at TEXT NOT NULL DEFAULT (datetime('now')),
      added_by TEXT
    );

    CREATE TABLE plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      amount_grams INTEGER NOT NULL UNIQUE CHECK (amount_grams > 0),
      price_toman INTEGER NOT NULL CHECK (price_toman >= 0),
      is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_telegram_id TEXT NOT NULL,
      plan_id INTEGER NOT NULL,
      amount_grams INTEGER NOT NULL,
      price_snapshot_toman INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'awaiting_receipt'
        CHECK (
          status IN (
            'awaiting_receipt',
            'pending_review',
            'approved',
            'rejected',
            'expired'
          )
        ),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_by TEXT,
      reviewed_at TEXT,
      rejection_reason TEXT,
      manual_limit_increase_confirmed INTEGER NOT NULL DEFAULT 0
        CHECK (manual_limit_increase_confirmed IN (0, 1)),

      FOREIGN KEY (user_telegram_id)
        REFERENCES users(telegram_id),

      FOREIGN KEY (plan_id)
        REFERENCES plans(id)
    );

    CREATE UNIQUE INDEX one_active_request_per_user
    ON requests(user_telegram_id)
    WHERE status IN ('awaiting_receipt', 'pending_review');

    CREATE TABLE receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id INTEGER NOT NULL UNIQUE,
      telegram_file_id TEXT NOT NULL,
      telegram_file_unique_id TEXT,
      received_at TEXT NOT NULL DEFAULT (datetime('now')),

      FOREIGN KEY (request_id)
        REFERENCES requests(id)
    );

    CREATE TABLE audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_telegram_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE notification_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_telegram_id TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'sent', 'failed')),
      attempts INTEGER NOT NULL DEFAULT 0,
      next_attempt_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      sent_at TEXT,
      last_error TEXT
    );

    CREATE INDEX idx_requests_status
    ON requests(status);

    CREATE INDEX idx_requests_user
    ON requests(user_telegram_id);

    CREATE INDEX idx_outbox_status
    ON notification_outbox(status);
  `);
}

module.exports = { up };
