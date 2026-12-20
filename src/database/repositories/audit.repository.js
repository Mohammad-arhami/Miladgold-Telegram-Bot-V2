
const db = require("../connection");

const insertLog = db.prepare(`
  INSERT INTO audit_logs (
    admin_telegram_id,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (?, ?, ?, ?, ?)
`);

const findByEntity = db.prepare(`
  SELECT * FROM audit_logs
  WHERE entity_type = ? AND entity_id = ?
  ORDER BY created_at DESC
`);

const findRecent = db.prepare(`
  SELECT * FROM audit_logs
  ORDER BY created_at DESC
  LIMIT ?
`);

function createLog({
  adminTelegramId,
  action,
  entityType,
  entityId,
  details = null
}) {
  if (
    !adminTelegramId ||
    !action ||
    !entityType ||
    entityId === undefined ||
    entityId === null
  ) {
    throw new Error("Missing audit log information.");
  }

  const serializedDetails = details === null
    ? null
    : JSON.stringify(details);

  const result = insertLog.run(
    String(adminTelegramId),
    action,
    entityType,
    String(entityId),
    serializedDetails
  );

  return result.lastInsertRowid;
}

function getLogsByEntity(entityType, entityId) {
  return findByEntity.all(entityType, String(entityId));
}

function getRecentLogs(limit = 50) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500) {
    throw new Error("Invalid audit log limit.");
  }

  return findRecent.all(limit);
}

module.exports = {
  createLog,
  getLogsByEntity,
  getRecentLogs
};
