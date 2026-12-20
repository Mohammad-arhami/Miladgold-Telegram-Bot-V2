
const { Markup } = require("telegraf");

// منوی شیشه‌ای مشتری
function mainMenuKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(
        "🪙 افزایش حجم معاملاتی",
        "menu:plans"
      )
    ],
    [
      Markup.button.callback(
        "👤 حساب کاربری",
        "menu:account"
      )
    ],
    [
      Markup.button.callback(
        "💬 ارتباط با پشتیبانی",
        "menu:support"
      )
    ],
    [
      Markup.button.callback(
        "❌ لغو درخواست فعال",
        "menu:cancel"
      )
    ]
  ]);
}

// انتخاب پلن
function plansKeyboard(plans) {
  const buttons = plans.map((plan) => [
    Markup.button.callback(
      `${plan.name} - ${Number(plan.price_toman).toLocaleString("fa-IR")} تومان`,
      `select_plan:${plan.id}`
    )
  ]);

  buttons.push([
    Markup.button.callback("🔙 بازگشت به منوی اصلی", "back_to_menu")
  ]);

  return Markup.inlineKeyboard(buttons);
}

module.exports = {
  mainMenuKeyboard,
  plansKeyboard
};
