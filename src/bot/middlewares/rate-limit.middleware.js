
const requests = new Map();

let lastCleanup = Date.now();

function rateLimit(options = {}) {
  const windowMs = options.windowMs ?? 10000;
  const maxRequests = options.maxRequests ?? 8;
  const cleanupIntervalMs = 60000;

  return async (ctx, next) => {
    if (!ctx.from) {
      return next();
    }

    const now = Date.now();
    const userId = String(ctx.from.id);

    // پاک‌سازی دوره‌ای کاربران غیرفعال
    if (now - lastCleanup >= cleanupIntervalMs) {
      for (const [id, data] of requests.entries()) {
        const activeRequests = data.timestamps.filter(
          timestamp => now - timestamp < windowMs
        );

        if (
          activeRequests.length === 0 &&
          now - data.lastActivity >= windowMs * 2
        ) {
          requests.delete(id);
        }
      }

      lastCleanup = now;
    }

    let data = requests.get(userId) || {
      timestamps: [],
      lastActivity: now,
      lastWarning: 0
    };

    data.timestamps = data.timestamps.filter(
      timestamp => now - timestamp < windowMs
    );

    data.lastActivity = now;

    if (data.timestamps.length >= maxRequests) {
      // جلوگیری از ارسال هشدارهای پشت سر هم
      if (now - data.lastWarning >= windowMs) {
        data.lastWarning = now;

        await ctx.reply(
          "⏳ تعداد درخواست‌های شما بیش از حد مجاز است. کمی صبر کنید."
        );
      }

      requests.set(userId, data);
      return;
    }

    data.timestamps.push(now);
    requests.set(userId, data);

    return next();
  };
}

module.exports = rateLimit;
