
function up(db) {
  const userColumns = db.prepare("PRAGMA table_info(users)").all();
  const requestColumns = db.prepare("PRAGMA table_info(requests)").all();

  if (!userColumns.some(column => column.name === "current_volume_grams")) {
    db.exec(`
      ALTER TABLE users
      ADD COLUMN current_volume_grams REAL NOT NULL DEFAULT 0;
    `);
  }

  if (!requestColumns.some(column => column.name === "cancelled_at")) {
    db.exec(`
      ALTER TABLE requests
      ADD COLUMN cancelled_at TEXT;
    `);
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_requests_user
    ON requests(user_telegram_id, created_at DESC);
  `);
}

module.exports = { up };
