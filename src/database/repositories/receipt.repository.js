const db = require("../connection");

const insertReceipt = db.prepare(`
  INSERT INTO receipts (
    request_id,
    telegram_file_id,
    telegram_file_unique_id
  )
  SELECT ?, ?, NULL
  WHERE EXISTS (
    SELECT 1
    FROM requests
    WHERE id = ? AND status = 'awaiting_receipt'
  )
`);

const updateRequestStatus = db.prepare(`
  UPDATE requests
  SET
    status = 'pending_review',
    updated_at = datetime('now')
  WHERE id = ?
    AND status = 'awaiting_receipt'
`);

const findByRequestId = db.prepare(`
  SELECT * FROM receipts
  WHERE request_id = ?
`);

const findEligibleAdmins = db.prepare(`
  SELECT telegram_id
  FROM admins
  WHERE role IN ('owner', 'finance')
`);

const insertNotification = db.prepare(`
  INSERT INTO notification_outbox (
    recipient_telegram_id,
    message,
    reply_markup_json
  )
  VALUES (?, ?, ?)
`);

const transaction = db.transaction((requestId, fileId, userTelegramId, amount) => {
  const result = insertReceipt.run(
    requestId,
    fileId,
    requestId
  );

  if (result.changes !== 1) {
    throw new Error(
      "Request not found or is not awaiting a receipt."
    );
  }

  const statusResult = updateRequestStatus.run(requestId);

  if (statusResult.changes !== 1) {
    throw new Error("Could not update request status.");
  }

  const message =
    `🧾 رسید پرداخت جدید\n\n` +
    `شماره درخواست: ${requestId}\n` +
    `شناسه کاربر: ${userTelegramId}\n` +
    `مبلغ: ${Number(amount).toLocaleString("fa-IR")} تومان`;

  const keyboard = JSON.stringify({
    inline_keyboard: [[
      {
        text: "📋 مشاهده و مدیریت درخواست",
        callback_data: `admin_request:${requestId}`
      }
    ]]
  });

  for (const admin of findEligibleAdmins.all()) {
    insertNotification.run(
      admin.telegram_id,
      message,
      keyboard
    );
  }

  return findByRequestId.get(requestId);
});

function saveReceipt(
  requestId,
  fileId,
  userTelegramId,
  amount
) {
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    throw new Error("Invalid request ID.");
  }

  if (typeof fileId !== "string" || !fileId.trim()) {
    throw new Error("Invalid Telegram file ID.");
  }

  if (!userTelegramId) {
    throw new Error("Invalid Telegram user ID.");
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
    throw new Error("Invalid receipt amount.");
  }

  return transaction.immediate(
    requestId,
    fileId.trim(),
    String(userTelegramId),
    Number(amount)
  );
}

function getReceiptByRequestId(requestId) {
  return findByRequestId.get(requestId) ?? null;
}

module.exports = {
  saveReceipt,
  getReceiptByRequestId
};