
const outboxRepository = require(
  "../database/repositories/outbox.repository"
);

// حداکثر تعداد پیام‌هایی که در هر نوبت بررسی می‌شوند
const BATCH_SIZE = 20;

// پردازش یک اعلان
async function processNotification(bot, notification) {
  const claimed = outboxRepository.claimNotification(
    notification.id
  );

  // ممکن است Worker دیگری قبلاً آن را رزرو کرده باشد
  if (!claimed) {
    return "skipped";
  }

  try {
    const telegramOptions = claimed.reply_markup_json
      ? {
          reply_markup: JSON.parse(claimed.reply_markup_json)
        }
      : {};

    await bot.telegram.sendMessage(
      claimed.recipient_telegram_id,
      claimed.message,
      telegramOptions
    );

    const saved = outboxRepository.markNotificationSent(
      claimed.id
    );

    if (!saved) {
      throw new Error("Could not save notification success.");
    }

    console.log(`Notification ${claimed.id} sent successfully.`);

    return "sent";
  }  
 
  catch (error) {
    // تأخیر افزایشی بین تلاش‌ها
    const delaySeconds = Math.min(
      60 * Math.pow(2, claimed.attempts - 1),
      3600
    );

    outboxRepository.markNotificationFailed(
      claimed.id,
      error.message,
      delaySeconds
    );

    console.error(
      `Notification ${claimed.id} failed:`,
      error.message
    );

    return "failed";
  }
}

// پردازش یک دسته از اعلان‌ها
async function processBatch(bot) {
  if (!bot || !bot.telegram ||
      typeof bot.telegram.sendMessage !== "function") {
    throw new Error("A valid Telegram bot instance is required.");
  }

  // بازیابی پیام‌های رهاشده
  const recovered =
    outboxRepository.recoverStaleNotifications();

  if (recovered > 0) {
    console.log(`Recovered ${recovered} stale notifications.`);
  }

  const notifications =
    outboxRepository.getPendingNotifications(BATCH_SIZE);

  const results = {
    total: notifications.length,
    sent: 0,
    failed: 0,
    skipped: 0
  };

  // ارسال ترتیبی برای کنترل فشار روی تلگرام
  for (const notification of notifications) {
    const result = await processNotification(
      bot,
      notification
    );

    results[result]++;
  }

  return results;
}

module.exports = {
  processNotification,
  processBatch
};
