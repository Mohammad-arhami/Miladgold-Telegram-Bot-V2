function up(db) {
  db.exec(`
    ALTER TABLE notification_outbox
    ADD COLUMN reply_markup_json TEXT;
  `);
}

module.exports = { up };