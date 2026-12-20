const userService = require("../../../services/user.service");
const requestService = require("../../../services/request.service");

async function accountHandler(ctx) {
  try {
    const user = userService.getUser(ctx.from.id);

    if (!user) {
      return ctx.reply("اطلاعات حساب شما ثبت نشده است.");
    }

    const stats = requestService.getUserRequestStats(ctx.from.id);

    await ctx.reply(
      `👤 حساب کاربری میلاد گلد\n\n` +
      `نام: ${user.first_name || "-"}\n` +
      `نام کاربری: ${user.username ? "@" + user.username : "-"}\n\n` +
      `📦 حجم معاملاتی ثبت‌شده: ${Number(user.current_volume_grams || 0).toLocaleString("fa-IR")} گرم\n\n` +
      `📋 تعداد کل درخواست‌ها: ${Number(stats.total_requests || 0).toLocaleString("fa-IR")}\n` +
      `✅ درخواست‌های تأییدشده: ${Number(stats.approved_requests || 0).toLocaleString("fa-IR")}\n` +
      `⏳ درخواست‌های در انتظار: ${Number(stats.pending_requests || 0).toLocaleString("fa-IR")}\n` +
      `❌ درخواست‌های لغوشده: ${Number(stats.cancelled_requests || 0).toLocaleString("fa-IR")}`
    );
  } catch (error) {
    console.error("Account handler error:", error.message);
    await ctx.reply("دریافت اطلاعات حساب با خطا مواجه شد.");
  }
}

module.exports = accountHandler;