
require("dotenv").config();

const db = require("./connection");
const defaultPlans = require("./seeds/001_default_plans");

const migrations = [
  {
    id: "001_initial_schema",
    migration: require("./migrations/001_initial_schema")
  },
  {
    id: "002_outbox_recovery",
    migration: require("./migrations/002_outbox_recovery")
  },
  {
    id: "003_admin_pending_actions",
    migration: require("./migrations/003_admin_pending_actions")
  },
  {
    id: "004_outbox_reply_markup",
    migration: require("./migrations/004_outbox_reply_markup")
  },
  {
    id: "005_account_and_cancellation",
    migration: require("./migrations/005_account_and_cancellation")
  }
];

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  for (const item of migrations) {
    const alreadyApplied = db.prepare(`
      SELECT id FROM schema_migrations WHERE id = ?
    `).get(item.id);

    if (alreadyApplied) {
      console.log(`Migration already applied: ${item.id}`);
      continue;
    }

    const transaction = db.transaction(() => {
      item.migration.up(db);

      db.prepare(`
        INSERT INTO schema_migrations (id) VALUES (?)
      `).run(item.id);
    });

    transaction.immediate();
    console.log(`Migration completed: ${item.id}`);
  }

  // درج پلن‌های پیش‌فرض؛ اجرای مجدد باعث درج تکراری نمی‌شود.
  defaultPlans.run(db);
  console.log("Default plans seeded successfully.");

} catch (error) {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;

} finally {
  if (db.open) db.close();
}
