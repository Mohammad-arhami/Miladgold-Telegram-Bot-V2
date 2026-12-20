
require("dotenv").config();

const db = require("./connection");

function bootstrapOwner() {
  const ownerId = process.env.OWNER_ID;

  if (!ownerId || !/^\d+$/.test(ownerId)) {
    throw new Error("Invalid OWNER_ID in .env");
  }

  const insertOwner = db.prepare(`
    INSERT INTO admins (telegram_id, role, added_by)
    VALUES (?, 'owner', 'BOOTSTRAP')
    ON CONFLICT(telegram_id)
    DO UPDATE SET role = 'owner'
  `);

  insertOwner.run(ownerId);

  const owner = db.prepare(`
    SELECT telegram_id, role
    FROM admins
    WHERE telegram_id = ?
  `).get(ownerId);

  console.log("Owner registered successfully:", owner);
}

try {
  bootstrapOwner();
} catch (error) {
  console.error("Owner bootstrap failed:", error.message);
  process.exitCode = 1;
} finally {
  if (db.open) db.close();
}
