
const userRepository = require(
  "../database/repositories/user.repository"
);

// ثبت یا به‌روزرسانی کاربر تلگرام
function registerTelegramUser(telegramUser) {
  if (
    !telegramUser ||
    telegramUser.id === undefined ||
    telegramUser.id === null
  ) {
    throw new Error("Invalid Telegram user.");
  }

  return userRepository.createOrUpdate({
    telegramId: telegramUser.id,
    username: telegramUser.username ?? null,
    firstName: telegramUser.first_name ?? null,
    lastName: telegramUser.last_name ?? null
  });
}

// دریافت اطلاعات کاربر
function getUser(telegramId) {
  if (
    telegramId === undefined ||
    telegramId === null ||
    String(telegramId).trim() === ""
  ) {
    throw new Error("Invalid Telegram ID.");
  }

  return userRepository.findById(telegramId);
}

module.exports = {
  registerTelegramUser,
  getUser
};
