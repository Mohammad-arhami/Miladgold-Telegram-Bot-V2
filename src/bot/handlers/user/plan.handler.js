
const planService = require("../../../services/plan.service");
const requestService = require("../../../services/request.service");
const userKeyboard = require("../../keyboards/user.keyboard");

// نمایش پلن‌های فعال
async function showPlansHandler(ctx) {
  try {
    const plans = planService.getAvailablePlans();

    if (plans.length === 0) {
      await ctx.reply("در حال حاضر هیچ پلن فعالی وجود ندارد.");
      return;
    }

    await ctx.reply(
      "لطفاً حجم موردنظر خود را انتخاب کنید:",
      userKeyboard.plansKeyboard(plans)
    );

  } catch (error) {
    console.error("Show plans error:", error.message);
    await ctx.reply("خطا در دریافت پلن‌ها. لطفاً دوباره تلاش کنید.");
  }
}

// ثبت درخواست پس از انتخاب پلن
async function selectPlanHandler(ctx) {
  try {
    const planId = Number(
      ctx.callbackQuery.data.split(":")[1]
    );

    if (!Number.isSafeInteger(planId) || planId <= 0) {
      throw new Error("Invalid plan selection.");
    }

    const request = requestService.createPurchaseRequest(
      ctx.from,
      planId
    );

    await ctx.answerCbQuery("درخواست شما ثبت شد.");

    await ctx.editMessageText(
      `✅ درخواست شما با موفقیت ثبت شد.\n\n` +
      `شماره درخواست: ${request.id}\n` +
      `حجم درخواستی: ${request.amount_grams} گرم\n` +
      `مبلغ قابل پرداخت: ${Number(request.price_snapshot_toman).toLocaleString("fa-IR")} تومان\n\n` +
      `💳 اطلاعات کارت جهت واریز\n\n` +
      `شماره کارت:\n` +
      `6104-3377-3515-5879\n\n` +
      `به نام: محمد ارحمی عنبران\n\n` +
      `📸 لطفاً پس از واریز، رسید پرداخت را به صورت تصویر ارسال کنید.`
    );

  } catch (error) {
    console.error("Select plan error:", error.message);

    await ctx.answerCbQuery(
      "ثبت درخواست انجام نشد.",
      { show_alert: true }
    );

    await ctx.reply(
      error.message === "You already have an active request."
        ? "شما یک درخواست فعال دارید. ابتدا باید همان درخواست تعیین تکلیف شود."
        : "ثبت درخواست با مشکل مواجه شد. لطفاً دوباره تلاش کنید."
    );
  }
}

module.exports = {
  showPlansHandler,
  selectPlanHandler
};
