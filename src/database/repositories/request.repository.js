const db = require("../connection");

const findByIdQuery = db.prepare(`
  SELECT
    r.*,
    u.username,
    u.first_name,
    u.last_name,
    u.current_volume_grams,
    p.name AS plan_name
  FROM requests r
  JOIN users u ON u.telegram_id = r.user_telegram_id
  JOIN plans p ON p.id = r.plan_id
  WHERE r.id = ?
`);

const insertRequest = db.prepare(`
  INSERT INTO requests (
    user_telegram_id,
    plan_id,
    amount_grams,
    price_snapshot_toman
  )
  SELECT ?, id, amount_grams, price_toman
  FROM plans
  WHERE id = ? AND is_active = 1
`);

const findPendingQuery = db.prepare(`
  SELECT
    r.*,
    u.username,
    u.first_name,
    u.last_name,
    p.name AS plan_name
  FROM requests r
  JOIN users u ON u.telegram_id = r.user_telegram_id
  JOIN plans p ON p.id = r.plan_id
  WHERE r.status = 'pending_review'
  ORDER BY r.created_at ASC
`);

const approveQuery = db.prepare(`
  UPDATE requests
  SET
    status = 'approved',
    reviewed_by = ?,
    reviewed_at = datetime('now'),
    manual_limit_increase_confirmed = 1,
    updated_at = datetime('now')
  WHERE id = ?
    AND status = 'pending_review'
`);

const rejectQuery = db.prepare(`
  UPDATE requests
  SET
    status = 'rejected',
    reviewed_by = ?,
    reviewed_at = datetime('now'),
    rejection_reason = ?,
    updated_at = datetime('now')
  WHERE id = ?
    AND status = 'pending_review'
`);

const increaseUserVolume = db.prepare(`
  UPDATE users
  SET current_volume_grams = current_volume_grams + (
    SELECT amount_grams FROM requests WHERE id = ?
  )
  WHERE telegram_id = (
    SELECT user_telegram_id FROM requests WHERE id = ?
  )
`);

const insertAudit = db.prepare(`
  INSERT INTO audit_logs (
    admin_telegram_id,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (?, ?, 'request', ?, ?)
`);

const insertOutbox = db.prepare(`
  INSERT INTO notification_outbox (
    recipient_telegram_id,
    message
  )
  VALUES (?, ?)
`);

function createRequest(userTelegramId, planId) {
  const result = insertRequest.run(
    String(userTelegramId),
    planId
  );

  if (result.changes !== 1) {
    throw new Error("Plan not found or inactive.");
  }

  return findByIdQuery.get(result.lastInsertRowid);
}

function findRequestById(requestId) {
  return findByIdQuery.get(requestId) ?? null;
}

function getPendingRequests() {
  return findPendingQuery.all();
}

function approveRequest(requestId, adminTelegramId, manualConfirmed) {
  if (manualConfirmed !== true) {
    throw new Error(
      "Manual limit increase must be confirmed first."
    );
  }

  const transaction = db.transaction(() => {
    const result = approveQuery.run(
      String(adminTelegramId),
      requestId
    );

    if (result.changes !== 1) {
      return false;
    }

    const volumeResult = increaseUserVolume.run(
      requestId,
      requestId
    );

    if (volumeResult.changes !== 1) {
      throw new Error("Could not update user trading volume.");
    }

    const request = findByIdQuery.get(requestId);

    if (!request) {
      throw new Error("Approved request could not be loaded.");
    }

    insertAudit.run(
      String(adminTelegramId),
      "request_approved",
      String(requestId),
      JSON.stringify({
        manualLimitIncreaseConfirmed: true,
        amountGrams: request.amount_grams,
        newVolumeGrams: request.current_volume_grams
      })
    );

    const customerName = request.first_name || "نامشخص";
    const addedVolume = Number(request.amount_grams || 0);
    const newVolume = Number(request.current_volume_grams || 0);

    const message =
      `🎉 افزایش حجم معاملاتی شما تأیید شد.\n\n` +
      `👤 نام: ${customerName}\n` +
      `➕ حجم افزوده‌شده: ${addedVolume.toLocaleString("fa-IR")} گرم\n` +
      `📦 حجم معاملاتی جدید: ${newVolume.toLocaleString("fa-IR")} گرم\n` +
      `🧾 شماره درخواست: ${requestId}`;

    insertOutbox.run(request.user_telegram_id, message);

    return request;
  });

  return transaction.immediate();
}

function rejectRequest(requestId, adminTelegramId, reason) {
  if (
    typeof reason !== "string" ||
    reason.trim().length < 3 ||
    reason.trim().length > 1000
  ) {
    throw new Error("Invalid rejection reason.");
  }

  const transaction = db.transaction(() => {
    const cleanReason = reason.trim();

    const result = rejectQuery.run(
      String(adminTelegramId),
      cleanReason,
      requestId
    );

    if (result.changes !== 1) {
      return false;
    }

    const request = findByIdQuery.get(requestId);

    if (!request) {
      throw new Error("Rejected request could not be loaded.");
    }

    insertAudit.run(
      String(adminTelegramId),
      "request_rejected",
      String(requestId),
      JSON.stringify({ reason: cleanReason })
    );

    const message =
      `❌ درخواست شما رد شد.\n` +
      `شماره درخواست: ${requestId}\n` +
      `دلیل: ${cleanReason}`;

    insertOutbox.run(request.user_telegram_id, message);

    return request;
  });

  return transaction.immediate();
}

const findAwaitingReceiptQuery = db.prepare(`
  SELECT *
  FROM requests
  WHERE user_telegram_id = ?
    AND status = 'awaiting_receipt'
  ORDER BY created_at DESC
  LIMIT 1
`);

function findAwaitingReceiptByUser(telegramId) {
  return findAwaitingReceiptQuery.get(String(telegramId)) ?? null;
}

const cancelRequestQuery = db.prepare(`
  UPDATE requests
  SET
    status = 'expired',
    cancelled_at = datetime('now'),
    updated_at = datetime('now')
  WHERE id = ?
    AND user_telegram_id = ?
    AND status IN ('awaiting_receipt', 'pending_review')
    AND cancelled_at IS NULL
`);

function cancelRequest(requestId, telegramId) {
  return db.transaction(() => {
    const result = cancelRequestQuery.run(
      requestId,
      String(telegramId)
    );

    return result.changes === 1;
  }).immediate();
}

const getUserRequestStatsQuery = db.prepare(`
  SELECT
    COUNT(*) AS total_requests,
    SUM(CASE WHEN cancelled_at IS NOT NULL THEN 1 ELSE 0 END) AS cancelled_requests,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved_requests,
    SUM(CASE WHEN status = 'pending_review' THEN 1 ELSE 0 END) AS pending_requests
  FROM requests
  WHERE user_telegram_id = ?
`);

function getUserRequestStats(telegramId) {
  return getUserRequestStatsQuery.get(String(telegramId));
}

const findUserPendingQuery = db.prepare(`
  SELECT *
  FROM requests
  WHERE user_telegram_id = ?
    AND status = 'pending_review'
  ORDER BY created_at DESC
  LIMIT 1
`);

function getUserPendingRequest(telegramId) {
  return findUserPendingQuery.get(String(telegramId)) ?? null;
}

module.exports = {
  createRequest,
  findRequestById,
  getPendingRequests,
  approveRequest,
  rejectRequest,
  findAwaitingReceiptByUser,
  cancelRequest,
  getUserRequestStats,
  getUserPendingRequest
};