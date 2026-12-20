
const userService = require("../../services/user.service");
const adminService = require("../../services/admin.service");

async function authMiddleware(ctx, next) {
  if (!ctx.from) {
    return next();
  }

  try {
    const telegramId = String(ctx.from.id);

    const user = userService.registerTelegramUser(ctx.from);
    const admin = adminService.getAdmin(telegramId);

    ctx.state.auth = {
      telegramId,
      user,
      admin,
      isAdmin: Boolean(admin),
      role: admin?.role || "user"
    };

    return next();

  } catch (error) {
    console.error(
      "Authentication middleware error:",
      error.message
    );

    throw error;
  }
}

module.exports = authMiddleware;
