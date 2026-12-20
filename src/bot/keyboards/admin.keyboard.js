
const { Markup } = require("telegraf");

// منوی شیشه‌ای مالک
function adminMainKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(
        "📋 درخواست‌های در انتظار بررسی",
        "menu:admin_requests"
      )
    ],
    [
      Markup.button.callback(
        "🔄 بروزرسانی درخواست‌ها",
        "menu:admin_refresh"
      )
    ],
    [
      Markup.button.callback(
        "👥 مدیریت مدیران",
        "menu:management"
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
        "🎧 پشتیبانی",
        "menu:support"
      )
    ]
  ]);
}

// منوی شیشه‌ای مدیر مالی
function financeMainKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(
        "📋 درخواست‌های در انتظار بررسی",
        "menu:admin_requests"
      )
    ],
    [
      Markup.button.callback(
        "🔄 بروزرسانی درخواست‌ها",
        "menu:admin_refresh"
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
    ]
  ]);
}

// منوی شیشه‌ای پشتیبان
function supportMainKeyboard() {
  return Markup.inlineKeyboard([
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
    ]
  ]);
}

// فهرست درخواست‌ها
function requestListKeyboard(requests) {
  const buttons = requests.map((request) => [
    Markup.button.callback(
      `درخواست شماره ${request.id}`,
      `admin_request:${request.id}`
    )
  ]);

  return Markup.inlineKeyboard(buttons);
}

// دکمه‌های بررسی درخواست
function requestActionsKeyboard(requestId) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(
        "✅ بررسی و تأیید",
        `prepare_approve:${requestId}`
      )
    ],
    [
      Markup.button.callback(
        "❌ رد درخواست",
        `prepare_reject:${requestId}`
      )
    ]
  ]);
}

// تأیید نهایی پرداخت
function confirmApprovalKeyboard(requestId) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(
        "✅ تأیید نهایی",
        `confirm_approve:${requestId}`
      )
    ],
    [
      Markup.button.callback(
        "لغو عملیات",
        `cancel_review:${requestId}`
      )
    ]
  ]);
}

module.exports = {
  adminMainKeyboard,
  financeMainKeyboard,
  supportMainKeyboard,
  requestListKeyboard,
  requestActionsKeyboard,
  confirmApprovalKeyboard
};
