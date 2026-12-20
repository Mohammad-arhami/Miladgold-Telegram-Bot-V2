
const { Markup } = require("telegraf");

const {
  mainMenuKeyboard
} = require("../../keyboards/user.keyboard");

const {
  adminMainKeyboard,
  financeMainKeyboard,
  supportMainKeyboard
} = require("../../keyboards/admin.keyboard");

async function startHandler(ctx) {
  try {
    const admin = ctx.state.auth?.admin;
    const firstName = ctx.from?.first_name || "دوست عزیز";

    let message = `سلام ${firstName} عزیز 🌟\nبه ربات میلاد گلد خوش آمدید.`;

    let keyboard = mainMenuKeyboard();

    if (admin?.role === "owner") {
      message = `سلام ${firstName} عزیز 👑\nبه پنل مالک میلاد گلد خوش آمدید.`;
      keyboard = adminMainKeyboard();
    } else if (admin?.role === "finance") {
      message = `سلام ${firstName} عزیز 💰\nبه پنل مدیریت مالی خوش آمدید.`;
      keyboard = financeMainKeyboard();
    } else if (admin?.role === "support") {
      message = `سلام ${firstName} عزیز 🎧\nبه پنل پشتیبانی میلاد گلد خوش آمدید.`;
      keyboard = supportMainKeyboard();
    }

    // نمایش فقط دستور Start در منوی تلگرام
    const commands = [
      { command: "start", description: "شروع ربات" }
    ];

    await ctx.telegram.setMyCommands(commands, {
      scope: { type: "default" }
    });

    await ctx.telegram.setMyCommands(commands, {
      scope: {
        type: "chat",
        chat_id: ctx.chat.id
      }
    });

    // نمایش منوی شیشه‌ای متناسب با نقش
    return ctx.reply(message, keyboard);

  } catch (error) {
    console.error("Start handler error:", error);

    return ctx.reply(
      "ورود به ربات با خطا مواجه شد. لطفاً دوباره /start را بزنید."
    );
  }
}

module.exports = startHandler;
