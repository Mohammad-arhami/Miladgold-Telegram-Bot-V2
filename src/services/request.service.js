
const userService = require("./user.service");
const planService = require("./plan.service");

const requestRepository = require(
  "../database/repositories/request.repository"
);

// ایجاد درخواست افزایش حجم معاملاتی
function createPurchaseRequest(telegramUser, planId) {
  const plan = planService.getPlan(planId);
  const user = userService.registerTelegramUser(telegramUser);

  try {
    return requestRepository.createRequest(
      user.telegram_id,
      plan.id
    );
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new Error("You already have an active request.");
    }

    throw error;
  }
}

// دریافت درخواست با شناسه
function getRequest(requestId) {
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    throw new Error("Invalid request ID.");
  }

  return requestRepository.findRequestById(requestId);
}

// دریافت درخواست‌های در انتظار بررسی
function getPendingRequests() {
  return requestRepository.getPendingRequests();
}

// لغو درخواست فعال توسط صاحب درخواست
function cancelUserRequest(telegramId) {
  const awaitingReceipt =
    requestRepository.findAwaitingReceiptByUser(telegramId);

  const pendingReview =
    requestRepository.getUserPendingRequest(telegramId);

  const activeRequest = awaitingReceipt || pendingReview;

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

// دریافت آمار درخواست‌های مشتری
function getUserRequestStats(telegramId) {
  return requestRepository.getUserRequestStats(telegramId);
}

module.exports = {
  createPurchaseRequest,
  getRequest,
  getPendingRequests,
  cancelUserRequest,
  getUserRequestStats
};
