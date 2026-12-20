
const config = require("../../../config");
const { Markup } = require("telegraf");

async function supportHandler(ctx) {
  const { phone1, phone2, telegram } = config.support;

  let message = "📞 پشتیبانی میلاد گلد\n\n";
  message += "برای پیگیری درخواست یا دریافت راهنمایی با ما در ارتباط باشید.\n\n";

  if (phone1) {
    message += `📱 شماره تماس اول: ${phone1}\n`;
  }

  if (phone2) {
    message += `📱 شماره تماس دوم: ${phone2}\n`;
  }

  if (!phone1 && !phone2) {
    message += "شماره تماس پشتیبانی هنوز ثبت نشده است.\n";
  }

  const keyboard = telegram
    ? Markup.inlineKeyboard([
        Markup.button.url(
          "💬 ارتباط با پشتیبانی در تلگرام",
          `https://t.me/${telegram.replace(/^@/, "")}`
        )
      ])
    : undefined;

  if (!telegram) {
    message += "\nارتباط مستقیم تلگرام هنوز تنظیم نشده است.";
  }

  await ctx.reply(message, keyboard);
}

module.exports = supportHandler;
