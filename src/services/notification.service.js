
const outboxRepository = require(
  "../database/repositories/outbox.repository"
);

const adminRepository = require(
  "../database/repositories/admin.repository"
);

function notifyUser(telegramId, message) {
  if (!telegramId || typeof message !== "string" || !message.trim()) {
    throw new Error("Invalid notification data.");
  }

  return outboxRepository.enqueue(
    telegramId,
    message.trim()
  );
}

function notifyAdmins(
  message,
  allowedRoles = ["owner", "finance"],
  replyMarkup = null
) {
  if (typeof message !== "string" || !message.trim()) {
    throw new Error("Invalid notification message.");
  }

  const admins = adminRepository.findAllAdmins();

  const recipients = admins.filter(admin =>
    allowedRoles.includes(admin.role)
  );

  const notificationIds = [];

  for (const admin of recipients) {
    const id = outboxRepository.enqueue(
      admin.telegram_id,
      message.trim(),
      replyMarkup
    );

    notificationIds.push(id);
  }

  return notificationIds;
}

module.exports = {
  notifyUser,
  notifyAdmins
};
