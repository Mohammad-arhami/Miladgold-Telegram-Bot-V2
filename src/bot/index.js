
const { Telegraf } = require("telegraf");
const { SocksProxyAgent } = require("socks-proxy-agent");

const errorMiddleware = require("./middlewares/error.middleware");
const rateLimitMiddleware = require("./middlewares/rate-limit.middleware");
const authMiddleware = require("./middlewares/auth.middleware");

const startHandler = require("./handlers/user/start.handler");
const receiptHandler = require("./handlers/user/receipt.handler");

const adminHandlers = require("./handlers/admin");
const reviewHandlers = require("./handlers/admin/review.handler");
const managementHandlers = require("./handlers/admin/management.handler");

const accountHandler = require("./handlers/user/account.handler");
const supportHandler = require("./handlers/user/support.handler");
const cancelRequestHandler = require("./handlers/user/cancel.handler");

const {
  showPlansHandler,
  selectPlanHandler
} = require("./handlers/user/plan.handler");

const userKeyboard = require("./keyboards/user.keyboard");

function createBot(token) {
  if (!token || typeof token !== "string") {
    throw new Error("Telegram Bot Token is required.");
  }

  const proxyUrl = process.env.PROXY_URL;

  const botOptions = proxyUrl
    ? {
        telegram: {
          agent: new SocksProxyAgent(proxyUrl)
        }
      }
    : {};

  const bot = new Telegraf(token, botOptions);

  bot.use(errorMiddleware);
  bot.use(rateLimitMiddleware());
  bot.use(authMiddleware);

  // شروع ربات
  bot.start(startHandler);

  // دستورات متنی قدیمی همچنان فعال می‌مانند
  bot.command("plans", showPlansHandler);
  bot.command("account", accountHandler);
  bot.command("support", supportHandler);
  bot.command("cancelrequest", cancelRequestHandler);

  bot.command("requests", adminHandlers.showPendingRequests);
  bot.command("refresh", adminHandlers.showPendingRequests);
  bot.command("management", managementHandlers.showManagementPanel);

  bot.command("admin", adminHandlers.showAdminPanel);
  bot.command("admins", managementHandlers.listAdmins);
  bot.command("addadmin", managementHandlers.addAdminHandler);
  bot.command("changerole", managementHandlers.changeAdminRoleHandler);
  bot.command("removeadmin", managementHandlers.removeAdminHandler);

  // ==================================
  // دکمه‌های شیشه‌ای منوی اصلی
  // ==================================

  bot.action("menu:plans", async (ctx) => {
    await ctx.answerCbQuery();
    return showPlansHandler(ctx);
  });

  bot.action("menu:account", async (ctx) => {
    await ctx.answerCbQuery();
    return accountHandler(ctx);
  });

  bot.action("menu:support", async (ctx) => {
    await ctx.answerCbQuery();
    return supportHandler(ctx);
  });

  bot.action("menu:cancel", async (ctx) => {
    await ctx.answerCbQuery();
    return cancelRequestHandler(ctx);
  });

  // انتخاب پلن
  bot.action(/^select_plan:\d+$/, selectPlanHandler);

  // بازگشت به منوی اصلی
  bot.action("back_to_menu", async (ctx) => {
    await ctx.answerCbQuery();
    return startHandler(ctx);
  });

  // ==================================
  // منوی شیشه‌ای مدیران
  // ==================================

  bot.action("menu:admin_requests", async (ctx) => {
    await ctx.answerCbQuery();
    return adminHandlers.showPendingRequests(ctx);
  });

  bot.action("menu:admin_refresh", async (ctx) => {
    await ctx.answerCbQuery();
    return adminHandlers.showPendingRequests(ctx);
  });

  bot.action("menu:management", async (ctx) => {
    await ctx.answerCbQuery();
    return managementHandlers.showManagementPanel(ctx);
  });

  // ==================================
  // نمایش درخواست و رسید
  // ==================================

  bot.action(
    /^admin_request:(\d+)$/,
    adminHandlers.showRequestDetails
  );

  bot.on("photo", receiptHandler);

  // ==================================
  // پشتیبانی از دکمه‌های متنی قدیمی
  // ==================================

  bot.hears("🪙 افزایش حجم معاملاتی", showPlansHandler);

  bot.hears(
    "📋 درخواست‌های در انتظار بررسی",
    adminHandlers.showPendingRequests
  );

  bot.hears(
    "👥 مدیریت مدیران",
    managementHandlers.showManagementPanel
  );

  bot.hears(
    "🔄 بروزرسانی درخواست‌ها",
    adminHandlers.showPendingRequests
  );

  bot.hears("👤 حساب کاربری", accountHandler);
  bot.hears("📞 پشتیبانی", supportHandler);
  bot.hears("❌ لغو درخواست فعال", cancelRequestHandler);

  bot.hears("🔙 بازگشت به منوی کاربر", async (ctx) => {
    return ctx.reply(
      "به منوی اصلی بازگشتید.",
      userKeyboard.mainMenuKeyboard()
    );
  });

  // ==================================
  // عملیات بررسی پرداخت
  // ==================================

  bot.action(
    /^prepare_approve:(\d+)$/,
    reviewHandlers.prepareApproval
  );

  bot.action(
    /^confirm_approve:(\d+)$/,
    reviewHandlers.confirmApproval
  );

  bot.action(
    /^prepare_reject:(\d+)$/,
    reviewHandlers.prepareRejection
  );

  bot.action(
    /^cancel_review:(\d+)$/,
    reviewHandlers.cancelReview
  );

  // دریافت دلیل رد درخواست
  bot.on("text", reviewHandlers.receiveRejectionReason);

  return bot;
}

module.exports = { createBot };
