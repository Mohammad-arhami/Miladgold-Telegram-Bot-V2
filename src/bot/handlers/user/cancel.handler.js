const requestService = require("../../../services/request.service");

async function cancelRequestHandler(ctx) {
  try {
    const request = requestService.cancelUserRequest(ctx.from.id);

    await ctx.reply(
      `✅ درخواست شماره ${request.id} لغو شد.\n\n` +
      "اکنون می‌توانید درخواست جدید ثبت کنید."
    );
  } catch (error) {
    if (error.message === "NO_ACTIVE_REQUEST") {
      return ctx.reply("شما درخواست فعالی برای لغو ندارید.");
    }

    if (error.message === "REQUEST_ALREADY_PROCESSED") {
      return ctx.reply("این درخواست قبلاً بررسی شده و قابل لغو نیست.");
    }

    console.error("Cancel request error:", error.message);
    await ctx.reply("لغو درخواست انجام نشد. دوباره تلاش کنید.");
  }
}

module.exports = cancelRequestHandler;