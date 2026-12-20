
const adminRepository = require(
  "../database/repositories/admin.repository"
);

// بررسی مدیر بودن کاربر
function getAdmin(telegramId) {
  if (!telegramId) {
    throw new Error("Telegram ID is required.");
  }

  return adminRepository.findById(telegramId);
}

// بررسی دسترسی بر اساس نقش
function hasPermission(telegramId, allowedRoles) {
  const admin = getAdmin(telegramId);

  if (!admin) {
    return false;
  }

  return allowedRoles.includes(admin.role);
}

// بررسی دسترسی کامل مالک
function isOwner(telegramId) {
  return hasPermission(telegramId, ["owner"]);
}

// بررسی دسترسی مالی
function canManagePayments(telegramId) {
  return hasPermission(telegramId, ["owner", "finance"]);
}

// بررسی دسترسی پشتیبانی
function canManageSupport(telegramId) {
  return hasPermission(telegramId, ["owner", "support"]);
}

module.exports = {
  getAdmin,
  hasPermission,
  isOwner,
  canManagePayments,
  canManageSupport
};
