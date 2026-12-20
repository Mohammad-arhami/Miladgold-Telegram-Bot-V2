
function up(db) {
  db.exec(`
    ALTER TABLE notification_outbox
    ADD COLUMN processing_started_at TEXT;

    ALTER TABLE notification_outbox
    ADD COLUMN max_attempts INTEGER NOT NULL DEFAULT 5;

    CREATE INDEX idx_outbox_processing
    ON notification_outbox(status, processing_started_at);
  `);
}

module.exports = { up };
