const requestReviewService = require(
  "../../../services/request-review.service"
);

const requestService = require(
  "../../../services/request.service"
);

const adminService = require(
  "../../../services/admin.service"
);


const adminActionRepository = require(
  "../../../database/repositories/admin-action.repository"
);

const adminKeyboard = require("../../keyboards/admin.keyboard");
const userService = require("../../../services/user.service");

const {
  showNextPendingRequest
} = require("./request.handler");

function hasFinanceAccess(ctx) {
  return Boolean(
    ctx.from &&
    adminService.canManagePayments(ctx.from.id)
  );
}

async function prepareApproval(ctx) {
  const requestId = Number(ctx.match[1]);

  if (!hasFinanceAccess(ctx)) {
    return ctx.answerCbQuery("دسترسی ندارید.", {
      show_alert: true
    });
  }

  const request = requestService.getRequest(requestId);

  if (!request || request.status !== "pending_review") {
    return ctx.answerCbQuery(
      "این درخواست دیگر قابل بررسی نیست.",
      { show_alert: true }
    );
  }

  await ctx.answerCbQuery();

  await ctx.reply(
    `درخواست شماره ${requestId}\n\n` +
    "پرداخت را بررسی کنید و در صورت تأیید، ابتدا حجم معاملاتی را به‌صورت دستی در نرم‌افزار میلاد گلد افزایش دهید.\n\n" +
    "فقط پس از انجام موفق این کار، تأیید نهایی را بزنید.",
    adminKeyboard.confirmApprovalKeyboard(requestId)
  );
}

async function confirmApproval(ctx) {
  const requestId = Number(ctx.match[1]);

  if (!hasFinanceAccess(ctx)) {
    return ctx.answerCbQuery("دسترسی ندارید.", {
      show_alert: true
    });
  }

  let approvedRequest;

  try {
    approvedRequest = requestReviewService.approveRequest(
      ctx.from.id,
      requestId,
      true
    );
  } catch (error) {
    console.error("Approval database error:", error.message);

    return ctx.answerCbQuery(
      "تأیید انجام نشد؛ ممکن است درخواست قبلاً بررسی شده باشد.",
      { show_alert: true }
    );
  }

  // اطلاعات مشتری بعد از ثبت افزایش حجم خوانده می‌شود.
  let customer = null;

  try {
    customer = userService.getUser(
      approvedRequest.user_telegram_id
    );
  } catch (error) {
    console.error("Customer lookup error:", error.message);
  }

  const customerName = customer?.first_name || "نامشخص";
  const addedVolume = Number(approvedRequest.amount_grams || 0);
  const newVolume = Number(customer?.current_volume_grams || 0);

  await ctx.answerCbQuery("درخواست تأیید شد.");

  try {
    await ctx.reply(
      `✅ افزایش حجم معاملاتی با موفقیت ثبت شد.\n\n` +
      `👤 نام مشتری: ${customerName}\n` +
      `➕ حجم افزوده‌شده: ${addedVolume.toLocaleString("fa-IR")} گرم\n` +
      `📦 حجم معاملاتی جدید: ${newVolume.toLocaleString("fa-IR")} گرم\n` +
      `🧾 شماره درخواست: ${requestId}`
    );
  } catch (error) {
    console.error("Approval admin message error:", error.message);
  }

  await showNextPendingRequest(ctx);
}

async function prepareRejection(ctx) {
  const requestId = Number(ctx.match[1]);

  if (!hasFinanceAccess(ctx)) {
    return ctx.answerCbQuery("دسترسی ندارید.", {
      show_alert: true
    });
  }

  const request = requestService.getRequest(requestId);

  if (!request || request.status !== "pending_review") {
    return ctx.answerCbQuery(
      "این درخواست دیگر قابل بررسی نیست.",
      { show_alert: true }
    );
  }

  try {
    const prompt = await ctx.reply(
      `لطفاً دلیل رد درخواست شماره ${requestId} را در پاسخ به همین پیام ارسال کنید:`,
      {
        reply_markup: {
          force_reply: true
        }
      }
    );

    adminActionRepository.setPendingRejection(
      ctx.from.id,
      requestId,
      prompt.message_id
    );

    await ctx.answerCbQuery();
  } catch (error) {
    console.error("Prepare rejection error:", error.message);

    await ctx.answerCbQuery(
      "آماده‌سازی رد درخواست انجام نشد.",
      { show_alert: true }
    );
  }
}

async function receiveRejectionReason(ctx) {
  if (
    !ctx.from ||
    !ctx.message?.text ||
    !hasFinanceAccess(ctx)
  ) {
    return;
  }

  const pending = adminActionRepository.getPendingAction(
    ctx.from.id
  );

  if (!pending) {
    return;
  }

  if (
    !ctx.message.reply_to_message ||
    ctx.message.reply_to_message.message_id !==
      pending.prompt_message_id
  ) {
    return;
  }

  const reason = ctx.message.text.trim();

  if (reason.length < 3 || reason.length > 1000) {
    await ctx.reply(
      "لطفاً دلیل رد معتبر و حداکثر ۱۰۰۰ کاراکتری ارسال کنید."
    );
    return;
  }

  let rejectedRequest;

  try {
    rejectedRequest = requestReviewService.rejectRequest(
      ctx.from.id,
      pending.request_id,
      reason
    );
  } catch (error) {
    console.error("Rejection database error:", error.message);

    adminActionRepository.clearPendingAction(ctx.from.id);

    await ctx.reply(
      "رد درخواست انجام نشد؛ ممکن است قبلاً بررسی شده باشد."
    );
    return;
  }

  adminActionRepository.clearPendingAction(ctx.from.id);

  try {
    await ctx.reply(
      `❌ درخواست شماره ${pending.request_id} رد شد.`
    );
  } catch (error) {
    console.error("Rejection admin message error:", error.message);
  }

  await showNextPendingRequest(ctx);
}

async function cancelReview(ctx) {
  if (!hasFinanceAccess(ctx)) {
    return ctx.answerCbQuery("دسترسی ندارید.", {
      show_alert: true
    });
  }

  const requestId = Number(ctx.match[1]);

  const pending = adminActionRepository.getPendingAction(
    ctx.from.id
  );

  if (pending && pending.request_id === requestId) {
    adminActionRepository.clearPendingAction(
      ctx.from.id,
      requestId
    );
  }

  await ctx.answerCbQuery("عملیات لغو شد.");

  await ctx.editMessageReplyMarkup({
    inline_keyboard: []
  });
}

module.exports = {
  prepareApproval,
  confirmApproval,
  prepareRejection,
  receiveRejectionReason,
  cancelReview
};