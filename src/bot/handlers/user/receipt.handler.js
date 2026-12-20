
const receiptService = require("../../../services/receipt.service");

async function receiptHandler(ctx) {
  try {
    const photo = ctx.message?.photo;

    if (!photo || photo.length === 0) {
      await ctx.reply("لطفاً رسید پرداخت را به‌صورت تصویر ارسال کنید.");
      return;
    }

    const request = receiptService.getAwaitingReceiptRequest(
      ctx.from.id
    );

    if (!request) {
      await ctx.reply(
        "شما درخواست فعالی که منتظر رسید باشد ندارید."
      );
      return;
    }

    // تلگرام چند اندازه تصویر می‌دهد؛ بزرگ‌ترین اندازه را انتخاب می‌کنیم.
    const bestPhoto = photo[photo.length - 1];

    receiptService.submitReceipt(
      ctx.from.id,
      request.id,
      bestPhoto.file_id,
      bestPhoto.file_unique_id
    );

    await ctx.reply(
      `✅ رسید شما با موفقیت ثبت شد.\n\n` +
      `شماره درخواست: ${request.id}\n\n` +
      "درخواست شما برای بررسی به مدیریت ارسال شد."
    );

  } catch (error) {
    console.error("Receipt handler error:", error.message);

    await ctx.reply(
      "ثبت رسید با مشکل مواجه شد. لطفاً دوباره تلاش کنید."
    );
  }
}

module.exports = receiptHandler;
