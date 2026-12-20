
const db = require("../connection");

// ذخیره عملیات رد در انتظار مدیر
function setPendingRejection(
  adminTelegramId,
  requestId,
  promptMessageId
) {
  if (
    !adminTelegramId ||
    !Number.isSafeInteger(requestId) ||
    requestId <= 0 ||
    !Number.isSafeInteger(promptMessageId) ||
    promptMessageId <= 0
  ) {
    throw new Error("Invalid pending rejection data.");
  }

  db.prepare(`
    INSERT INTO admin_pending_actions (
      admin_telegram_id,
      request_id,
      prompt_message_id,
      action
    )
    VALUES (?, ?, ?, 'reject')

    ON CONFLICT(admin_telegram_id) DO UPDATE SET
      request_id = excluded.request_id,
      prompt_message_id = excluded.prompt_message_id,
      action = excluded.action,
      created_at = datetime('now')
  `).run(
    String(adminTelegramId),
    requestId,
    promptMessageId
  );
}

// دریافت عملیات در انتظار مدیر
function getPendingAction(adminTelegramId) {
  return db.prepare(`
    SELECT *
    FROM admin_pending_actions
    WHERE admin_telegram_id = ?
  `).get(String(adminTelegramId)) ?? null;
}

// پاک کردن عملیات در انتظار
function clearPendingAction(adminTelegramId, requestId = null) {
  if (requestId === null) {
    return db.prepare(`
      DELETE FROM admin_pending_actions
      WHERE admin_telegram_id = ?
    `).run(String(adminTelegramId)).changes === 1;
  }

  return db.prepare(`
    DELETE FROM admin_pending_actions
    WHERE admin_telegram_id = ?
      AND request_id = ?
  `).run(String(adminTelegramId), requestId).changes === 1;
}

module.exports = {
  setPendingRejection,
  getPendingAction,
  clearPendingAction
};
