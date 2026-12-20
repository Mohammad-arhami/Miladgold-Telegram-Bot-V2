const requestRepository = require(
  "../database/repositories/request.repository"
);

const receiptRepository = require(
  "../database/repositories/receipt.repository"
);

function submitReceipt(telegramUserId, requestId, fileId) {
  if (
    !telegramUserId ||
    !Number.isSafeInteger(requestId) ||
    requestId <= 0 ||
    typeof fileId !== "string" ||
    !fileId.trim()
  ) {
    throw new Error("Invalid receipt submission.");
  }

  const request = requestRepository.findRequestById(requestId);

  if (!request) {
    throw new Error("Request not found.");
  }

  if (
    String(request.user_telegram_id) !== String(telegramUserId)
  ) {
    throw new Error(
      "You cannot submit a receipt for another user."
    );
  }

  if (request.status !== "awaiting_receipt") {
    throw new Error(
      "This request is not awaiting a receipt."
    );
  }

  return receiptRepository.saveReceipt(
    requestId,
    fileId,
    telegramUserId,
    request.price_snapshot_toman
  );
}

function getReceipt(requestId) {
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    throw new Error("Invalid request ID.");
  }

  return receiptRepository.getReceiptByRequestId(requestId);
}

function getAwaitingReceiptRequest(telegramUserId) {
  if (!telegramUserId) {
    throw new Error("Telegram ID is required.");
  }

  return requestRepository.findAwaitingReceiptByUser(
    telegramUserId
  );
}

function cancelUserRequest(telegramId) {
  if (!telegramId) {
    throw new Error("Telegram ID is required.");
  }

  const request =
    requestRepository.findAwaitingReceiptByUser(telegramId);

  const pending =
    requestRepository.getUserPendingRequest(telegramId);

  const activeRequest = request || pending;

  if (!activeRequest) {
    throw new Error("NO_ACTIVE_REQUEST");
  }

  const cancelled = requestRepository.cancelRequest(
    activeRequest.id,
    telegramId
  );

  if (!cancelled) {
    throw new Error("REQUEST_ALREADY_PROCESSED");
  }

  return activeRequest;
}

function getUserRequestStats(telegramId) {
  return requestRepository.getUserRequestStats(telegramId);
}

module.exports = {
  submitReceipt,
  getReceipt,
  getAwaitingReceiptRequest,
  cancelUserRequest,
  getUserRequestStats
};