
function up(db) {
  db.exec(`
    CREATE TABLE admin_pending_actions (
      admin_telegram_id TEXT PRIMARY KEY,
      request_id INTEGER NOT NULL,
      prompt_message_id INTEGER NOT NULL,
      action TEXT NOT NULL CHECK (
        action IN ('reject')
      ),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),

      FOREIGN KEY (request_id)
        REFERENCES requests(id)
    );
  `);
}

module.exports = { up };
