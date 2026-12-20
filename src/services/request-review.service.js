
const adminService = require("./admin.service");

const requestRepository = require(
  "../database/repositories/request.repository"
);

// بررسی دسترسی مالی
function ensureFinancePermission(adminTelegramId) {
  if (!adminService.canManagePayments(adminTelegramId)) {
    throw new Error("You do not have permission to review payments.");
  }
}

// دریافت درخواست‌های منتظر بررسی
function getPendingRequests(adminTelegramId) {
  ensureFinancePermission(adminTelegramId);

  return requestRepository.getPendingRequests();
}

// تأیید درخواست پس از افزایش دستی محدودیت معامله
function approveRequest(adminTelegramId, requestId, manualConfirmed) {
  ensureFinancePermission(adminTelegramId);

  if (manualConfirmed !== true) {
    throw new Error(
      "Manual trading limit increase must be confirmed."
    );
  }

  const request = requestRepository.findRequestById(requestId);

  if (!request) {
    throw new Error("Request not found.");
  }

  if (request.status !== "pending_review") {
    throw new Error("This request is no longer pending.");
  }

  const approved = requestRepository.approveRequest(
    requestId,
    adminTelegramId,
    true
  );

  if (!approved) {
    throw new Error(
      "Request was already processed or is no longer available."
    );
  }

  return requestRepository.findRequestById(requestId);
}

// رد درخواست همراه با دلیل
function rejectRequest(adminTelegramId, requestId, reason) {
  ensureFinancePermission(adminTelegramId);

  if (typeof reason !== "string" || !reason.trim()) {
    throw new Error("Rejection reason is required.");
  }

  const request = requestRepository.findRequestById(requestId);

  if (!request) {
    throw new Error("Request not found.");
  }

  if (request.status !== "pending_review") {
    throw new Error("This request is no longer pending.");
  }

  const rejected = requestRepository.rejectRequest(
    requestId,
    adminTelegramId,
    reason
  );

  if (!rejected) {
    throw new Error(
      "Request was already processed or is no longer available."
    );
  }

  return requestRepository.findRequestById(requestId);
}

module.exports = {
  getPendingRequests,
  approveRequest,
  rejectRequest
};
