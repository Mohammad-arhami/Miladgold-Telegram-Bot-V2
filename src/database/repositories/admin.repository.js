
const db = require("../connection");

const findByTelegramId = db.prepare(`
  SELECT * FROM admins WHERE telegram_id = ?
`);

const findAll = db.prepare(`
  SELECT * FROM admins ORDER BY added_at DESC
`);

const countOwners = db.prepare(`
  SELECT COUNT(*) AS total FROM admins WHERE role = 'owner'
`);

const insertAdmin = db.prepare(`
  INSERT INTO admins (telegram_id, role, added_by)
  VALUES (?, ?, ?)
`);

const updateRole = db.prepare(`
  UPDATE admins SET role = ? WHERE telegram_id = ?
`);

const deleteAdmin = db.prepare(`
  DELETE FROM admins WHERE telegram_id = ?
`);

const insertAudit = db.prepare(`
  INSERT INTO audit_logs (
    admin_telegram_id, action, entity_type, entity_id, details
  )
  VALUES (?, ?, 'admin', ?, ?)
`);

const allowedRoles = ["owner", "finance", "support"];

function validateTelegramId(id) {
  const value = String(id ?? "").trim();

  if (!/^\d{5,15}$/.test(value)) {
    throw new Error("Invalid Telegram ID.");
  }

  return value;
}

function findById(id) {
  return findByTelegramId.get(validateTelegramId(id)) ?? null;
}

function findAllAdmins() {
  return findAll.all();
}

function addAdmin(telegramId, role, actorTelegramId) {
  const targetId = validateTelegramId(telegramId);
  const actorId = validateTelegramId(actorTelegramId);

  if (!allowedRoles.includes(role)) {
    throw new Error("Invalid admin role.");
  }

  return db.transaction(() => {
    const actor = findByTelegramId.get(actorId);

    if (!actor || actor.role !== "owner") {
      throw new Error("Only an owner can add admins.");
    }

    if (targetId === actorId) {
      throw new Error("Cannot add yourself.");
    }

    if (findByTelegramId.get(targetId)) {
      throw new Error("This admin already exists.");
    }

    insertAdmin.run(targetId, role, actorId);

    insertAudit.run(
      actorId,
      "admin_added",
      targetId,
      JSON.stringify({ role })
    );

    return findByTelegramId.get(targetId);
  }).immediate();
}

function changeRole(telegramId, role, actorTelegramId) {
  const targetId = validateTelegramId(telegramId);
  const actorId = validateTelegramId(actorTelegramId);

  if (!allowedRoles.includes(role)) {
    throw new Error("Invalid admin role.");
  }

  return db.transaction(() => {
    const actor = findByTelegramId.get(actorId);
    const target = findByTelegramId.get(targetId);

    if (!actor || actor.role !== "owner") {
      throw new Error("Only an owner can change admin roles.");
    }

    if (!target) {
      throw new Error("Admin not found.");
    }

    if (targetId === actorId) {
      throw new Error("Cannot change your own role.");
    }

    if (target.role === "owner" && role !== "owner") {
      if (countOwners.get().total <= 1) {
        throw new Error("The last owner cannot be demoted.");
      }
    }

    if (target.role === role) return target;

    updateRole.run(role, targetId);

    insertAudit.run(
      actorId,
      "admin_role_changed",
      targetId,
      JSON.stringify({
        previousRole: target.role,
        newRole: role
      })
    );

    return findByTelegramId.get(targetId);
  }).immediate();
}

function removeAdmin(telegramId, actorTelegramId) {
  const targetId = validateTelegramId(telegramId);
  const actorId = validateTelegramId(actorTelegramId);

  return db.transaction(() => {
    const actor = findByTelegramId.get(actorId);
    const target = findByTelegramId.get(targetId);

    if (!actor || actor.role !== "owner") {
      throw new Error("Only an owner can remove admins.");
    }

    if (!target) {
      throw new Error("Admin not found.");
    }

    if (targetId === actorId) {
      throw new Error("Cannot remove yourself.");
    }

    if (
      target.role === "owner" &&
      countOwners.get().total <= 1
    ) {
      throw new Error("The last owner cannot be removed.");
    }

    deleteAdmin.run(targetId);

    insertAudit.run(
      actorId,
      "admin_removed",
      targetId,
      JSON.stringify({ previousRole: target.role })
    );

    return true;
  }).immediate();
}

module.exports = {
  findById,
  findAllAdmins,
  addAdmin,
  changeRole,
  removeAdmin
};
