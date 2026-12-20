
const db = require("../connection");

// ثبت اعلان جدید، همراه با دکمه‌های اختیاری
const insertNotification = db.prepare(`
  INSERT INTO notification_outbox (
    recipient_telegram_id,
    message,
    reply_markup_json
  )
  VALUES (?, ?, ?)
`);

const findPending = db.prepare(`
  SELECT *
  FROM notification_outbox
  WHERE status IN ('pending', 'failed')
    AND attempts < max_attempts
    AND (
      next_attempt_at IS NULL
      OR next_attempt_at <= datetime('now')
    )
  ORDER BY created_at ASC
  LIMIT ?
`);

const claimQuery = db.prepare(`
  UPDATE notification_outbox
  SET
    status = 'processing',
    attempts = attempts + 1,
    processing_started_at = datetime('now'),
    last_error = NULL
  WHERE id = ?
    AND status IN ('pending', 'failed')
    AND attempts < max_attempts
    AND (
      next_attempt_at IS NULL
      OR next_attempt_at <= datetime('now')
    )
`);

const markSentQuery = db.prepare(`
  UPDATE notification_outbox
  SET
    status = 'sent',
    sent_at = datetime('now'),
    next_attempt_at = NULL,
    processing_started_at = NULL,
    last_error = NULL
  WHERE id = ?
    AND status = 'processing'
`);

const markFailedQuery = db.prepare(`
  UPDATE notification_outbox
  SET
    status = 'failed',
    last_error = ?,
    next_attempt_at = CASE
      WHEN attempts < max_attempts
      THEN datetime('now', ?)
      ELSE NULL
    END,
    processing_started_at = NULL
  WHERE id = ?
    AND status = 'processing'
`);

function enqueue(recipientTelegramId, message, replyMarkup = null) {
  const recipient = String(recipientTelegramId ?? "").trim();

  if (
    !recipient ||
    recipient.length > 64 ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 4000
  ) {
    throw new Error("Invalid notification data.");
  }

  let replyMarkupJson = null;

  if (replyMarkup !== null) {
    if (
      typeof replyMarkup !== "object" ||
      Array.isArray(replyMarkup)
    ) {
      throw new Error("Invalid notification keyboard.");
    }

    replyMarkupJson = JSON.stringify(replyMarkup);

    if (replyMarkupJson.length > 10000) {
      throw new Error("Notification keyboard is too large.");
    }
  }

  const result = insertNotification.run(
    recipient,
    message.trim(),
    replyMarkupJson
  );

  return result.lastInsertRowid;
}

function getPendingNotifications(limit = 20) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Invalid notification limit.");
  }

  return findPending.all(limit);
}

function claimNotification(notificationId) {
  const transaction = db.transaction(() => {
    const result = claimQuery.run(notificationId);

    if (result.changes !== 1) {
      return null;
    }

    return db.prepare(`
      SELECT *
      FROM notification_outbox
      WHERE id = ?
    `).get(notificationId);
  });

  return transaction.immediate();
}

function recoverStaleNotifications(staleSeconds = 120) {
  if (
    !Number.isSafeInteger(staleSeconds) ||
    staleSeconds < 30 ||
    staleSeconds > 86400
  ) {
    throw new Error("Invalid recovery timeout.");
  }

  const result = db.prepare(`
    UPDATE notification_outbox
    SET
      status = 'failed',
      processing_started_at = NULL,
      next_attempt_at = CASE
        WHEN attempts < max_attempts
        THEN datetime('now', '+30 seconds')
        ELSE NULL
      END,
      last_error = 'Worker interrupted; notification recovered.'
    WHERE status = 'processing'
      AND processing_started_at <= datetime('now', ?)
  `).run(`-${staleSeconds} seconds`);

  return result.changes;
}

function markNotificationSent(notificationId) {
  return markSentQuery.run(notificationId).changes === 1;
}

function markNotificationFailed(
  notificationId,
  errorMessage,
  delaySeconds = 60
) {
  if (
    !Number.isSafeInteger(delaySeconds) ||
    delaySeconds < 1 ||
    delaySeconds > 86400
  ) {
    throw new Error("Invalid retry delay.");
  }

  return markFailedQuery.run(
    String(errorMessage || "Unknown error").slice(0, 1000),
    `+${delaySeconds} seconds`,
    notificationId
  ).changes === 1;
}

module.exports = {
  enqueue,
  getPendingNotifications,
  claimNotification,
  recoverStaleNotifications,
  markNotificationSent,
  markNotificationFailed
};
