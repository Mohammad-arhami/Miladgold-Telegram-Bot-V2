
const db = require("../database/connection");

function bootstrapOwner() {
  const ownerId = String(process.env.OWNER_ID || "").trim();

  const owners = db.prepare(`
    SELECT telegram_id FROM admins WHERE role = 'owner'
  `).all();

  if (!ownerId) {
    if (owners.length > 0) return owners;
    throw new Error("OWNER_ID is required for initial owner setup.");
  }

  if (!/^\d{5,15}$/.test(ownerId)) {
    throw new Error("OWNER_ID must be a valid Telegram numeric ID.");
  }

  const existing = db.prepare(`
    SELECT telegram_id, role FROM admins WHERE telegram_id = ?
  `).get(ownerId);

  if (existing && existing.role !== "owner") {
    throw new Error("OWNER_ID already exists with a different admin role.");
  }

  if (owners.length > 0) {
    if (!existing) {
      throw new Error(
        "OWNER_ID does not match an existing owner. Check your local .env."
      );
    }
    return owners;
  }

  if (existing) {
    throw new Error("Unexpected owner bootstrap state.");
  }

  const insertOwner = db.transaction(() => {
    db.prepare(`
      INSERT INTO admins (telegram_id, role, added_by)
      VALUES (?, 'owner', ?)
    `).run(ownerId, ownerId);
  });

  insertOwner.immediate();

  console.log("Initial owner registered successfully.");
  return [{ telegram_id: ownerId }];
}

module.exports = bootstrapOwner;
