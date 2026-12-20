
const requestReviewService = require("../../../services/request-review.service");
const receiptService = require("../../../services/receipt.service");
const requestService = require("../../../services/request.service");
const adminService = require("../../../services/admin.service");
const adminKeyboard = require("../../keyboards/admin.keyboard");

async function sendRequestDetails(ctx, request) {
  await ctx.reply(
    `📄 درخواست شماره ${request.id}\n\n` +
    `نام کاربر: ${request.first_name || "-"}\n` +
    `شناسه تلگرام: ${request.user_telegram_id}\n` +
    `حجم: ${request.amount_grams} گرم\n` +
    `مبلغ: ${Number(request.price_snapshot_toman).toLocaleString("fa-IR")} تومان\n` +
    `وضعیت: در انتظار بررسی`,
    adminKeyboard.requestActionsKeyboard(request.id)
  );

  const receipt = receiptService.getReceipt(request.id);

  if (receipt) {
    await ctx.replyWithPhoto(receipt.telegram_file_id, {
      caption: `رسید پرداخت درخواست شماره ${request.id}`
    });
  } else {
    await ctx.reply("برای این درخواست رسیدی پیدا نشد.");
  }
}

async function showPendingRequests(ctx) {
  try {
    const requests = requestReviewService.getPendingRequests(ctx.from.id);

    if (!requests.length) {
      return ctx.reply(
        "✅ هیچ درخواست منتظر بررسی وجود ندارد."
      );
    }

    await ctx.reply(
      `📋 تعداد درخواست‌های منتظر بررسی: ${requests.length}\n` +
      "اولین درخواست در ادامه نمایش داده می‌شود."
    );

    await sendRequestDetails(ctx, requests[0]);
  } catch (error) {
    console.error("Pending requests error:", error.message);
    await ctx.reply("دریافت درخواست‌ها با مشکل مواجه شد.");
  }
}

async function showNextPendingRequest(ctx) {
  try {
    const requests = requestReviewService.getPendingRequests(ctx.from.id);

    if (!requests.length) {
      await ctx.reply(
        "🎉 تمام درخواست‌ها بررسی شدند.\nدر حال حاضر درخواست معوقی نداریم."
      );
      return;
    }

    await ctx.reply(
      `📋 درخواست بعدی آماده بررسی است.\n` +
      `تعداد درخواست‌های باقی‌مانده: ${requests.length}`
    );

    await sendRequestDetails(ctx, requests[0]);
  } catch (error) {
    console.error("Next request error:", error.message);
    await ctx.reply("دریافت درخواست بعدی با مشکل مواجه شد.");
  }
}

async function showRequestDetails(ctx) {
  try {
    if (!adminService.canManagePayments(ctx.from.id)) {
      return ctx.answerCbQuery("شما دسترسی ندارید.", {
        show_alert: true
      });
    }

    const requestId = Number(ctx.match[1]);
    const request = requestService.getRequest(requestId);

    if (!request || request.status !== "pending_review") {
      return ctx.answerCbQuery(
        "این درخواست دیگر در انتظار بررسی نیست.",
        { show_alert: true }
      );
    }

    await ctx.answerCbQuery();
    await sendRequestDetails(ctx, request);
  } catch (error) {
    console.error("Request details error:", error.message);
    await ctx.reply("نمایش جزئیات درخواست با مشکل مواجه شد.");
  }
}

module.exports = {
  showPendingRequests,
  showRequestDetails,
  showNextPendingRequest
};
