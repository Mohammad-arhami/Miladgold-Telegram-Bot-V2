
function requireRoles(allowedRoles = []) {
  return async (ctx, next) => {
    const auth = ctx.state.auth;

    if (!auth || !auth.isAdmin) {
      await ctx.reply("⛔ شما دسترسی به این بخش را ندارید.");
      return;
    }

    if (!allowedRoles.includes(auth.role)) {
      await ctx.reply("⛔ سطح دسترسی شما برای این عملیات کافی نیست.");
      return;
    }

    return next();
  };
}

module.exports = {
  requireRoles
};
