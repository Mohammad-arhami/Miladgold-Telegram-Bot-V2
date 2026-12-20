
const adminService = require("../../../services/admin.service");
const adminKeyboard = require("../../keyboards/admin.keyboard");
const requestHandler = require("./request.handler");

async function showAdminPanel(ctx) {
  if (!adminService.canManagePayments(ctx.from.id)) {
    await ctx.reply("⛔ شما اجازه ورود به پنل مالی را ندارید.");
    return;
  }

  const admin = adminService.getAdmin(ctx.from.id);

  const keyboard = admin.role === "owner"
    ? adminKeyboard.adminMainKeyboard()
    : adminKeyboard.financeMainKeyboard();

  await ctx.reply(
    admin.role === "owner"
      ? "👑 به پنل مالک میلاد گلد خوش آمدید."
      : "💰 به پنل مدیریت مالی میلاد گلد خوش آمدید.",
    keyboard
  );
}

module.exports = {
  showAdminPanel,
  ...requestHandler
};
