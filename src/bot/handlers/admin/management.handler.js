
const adminService = require("../../../services/admin.service");
const managementService = require("../../../services/admin-management.service");

const roles = {
  owner: "مالک",
  finance: "مدیر مالی",
  support: "مدیر پشتیبانی"
};

function isOwner(ctx) {
  return Boolean(ctx.from && adminService.isOwner(ctx.from.id));
}

function parseArguments(ctx) {
  return ctx.message.text.trim().split(/\s+/).slice(1);
}

function validateTelegramId(id) {
  return typeof id === "string" && /^\d{5,15}$/.test(id);
}

// نمایش پنل مدیریت مدیران
async function showManagementPanel(ctx) {
  if (!isOwner(ctx)) {
    return ctx.reply("⛔ فقط مالک به مدیریت مدیران دسترسی دارد.");
  }

  try {
    const admins = managementService.getAdmins(ctx.from.id);

    const list = admins.map((admin, index) =>
      `${index + 1}. ${admin.telegram_id}\nنقش: ${roles[admin.role] || admin.role}`
    ).join("\n\n");

    await ctx.reply(
      "👥 مدیریت مدیران میلاد گلد\n\n" +
      (list || "هنوز مدیری ثبت نشده است.") +
      "\n\nدستورهای مدیریت:\n" +
      "/admins - مشاهده مدیران\n" +
      "/addadmin ID ROLE - افزودن مدیر\n" +
      "/changerole ID ROLE - تغییر نقش\n" +
      "/removeadmin ID - حذف مدیر\n\n" +
      "نقش‌های مجاز:\n" +
      "owner | finance | support\n\n" +
      "مثال:\n/addadmin 123456789 finance"
    );
  } catch (error) {
    console.error("Show management panel error:", error.message);
    await ctx.reply("دریافت اطلاعات مدیران با خطا مواجه شد.");
  }
}

// نمایش فهرست مدیران
async function listAdmins(ctx) {
  return showManagementPanel(ctx);
}

// افزودن مدیر
async function addAdminHandler(ctx) {
  if (!isOwner(ctx)) {
    return ctx.reply("⛔ فقط مالک می‌تواند مدیر اضافه کند.");
  }

  const [targetId, role] = parseArguments(ctx);

  if (!validateTelegramId(targetId) || !roles[role]) {
    return ctx.reply(
      "فرمت دستور صحیح نیست.\n\n" +
      "مثال:\n/addadmin 123456789 finance\n\n" +
      "نقش‌ها: owner، finance، support"
    );
  }

  try {
    await managementService.addAdmin(
      ctx.from.id,
      targetId,
      role
    );

    await ctx.reply(
      `✅ مدیر جدید اضافه شد.\n\nشناسه: ${targetId}\nنقش: ${roles[role]}`
    );
  } catch (error) {
    console.error("Add admin error:", error.message);

    if (error.message.includes("already exists")) {
      return ctx.reply("این شخص قبلاً مدیر است.");
    }

    await ctx.reply("افزودن مدیر انجام نشد. اطلاعات و دسترسی را بررسی کنید.");
  }
}

// تغییر نقش مدیر
async function changeAdminRoleHandler(ctx) {
  if (!isOwner(ctx)) {
    return ctx.reply("⛔ فقط مالک می‌تواند نقش مدیران را تغییر دهد.");
  }

  const [targetId, role] = parseArguments(ctx);

  if (!validateTelegramId(targetId) || !roles[role]) {
    return ctx.reply(
      "فرمت دستور صحیح نیست.\n\n" +
      "مثال:\n/changerole 123456789 support"
    );
  }

  try {
    await managementService.changeAdminRole(
      ctx.from.id,
      targetId,
      role
    );

    await ctx.reply(
      `✅ نقش مدیر تغییر کرد.\n\nشناسه: ${targetId}\nنقش جدید: ${roles[role]}`
    );
  } catch (error) {
    console.error("Change admin role error:", error.message);

    if (error.message.includes("last owner")) {
      return ctx.reply("⛔ امکان تنزل آخرین مالک وجود ندارد.");
    }

    if (error.message.includes("Cannot change your own role")) {
      return ctx.reply("⛔ امکان تغییر نقش حساب مالک فعلی وجود ندارد.");
    }

    if (error.message.includes("Admin not found")) {
      return ctx.reply("مدیر موردنظر پیدا نشد.");
    }

    await ctx.reply("تغییر نقش انجام نشد. اطلاعات را بررسی کنید.");
  }
}

// حذف مدیر
async function removeAdminHandler(ctx) {
  if (!isOwner(ctx)) {
    return ctx.reply("⛔ فقط مالک می‌تواند مدیر حذف کند.");
  }

  const [targetId] = parseArguments(ctx);

  if (!validateTelegramId(targetId)) {
    return ctx.reply(
      "فرمت دستور صحیح نیست.\n\nمثال:\n/removeadmin 123456789"
    );
  }

  try {
    await managementService.removeAdmin(
      ctx.from.id,
      targetId
    );

    await ctx.reply(`✅ مدیر با شناسه ${targetId} حذف شد.`);
  } catch (error) {
    console.error("Remove admin error:", error.message);

    if (error.message.includes("last owner")) {
      return ctx.reply("⛔ آخرین مالک را نمی‌توان حذف کرد.");
    }

    if (error.message.includes("Cannot remove yourself")) {
      return ctx.reply("⛔ امکان حذف حساب مالک فعلی وجود ندارد.");
    }

    if (error.message.includes("Admin not found")) {
      return ctx.reply("مدیر موردنظر پیدا نشد.");
    }

    await ctx.reply("حذف مدیر انجام نشد. اطلاعات را بررسی کنید.");
  }
}

module.exports = {
  showManagementPanel,
  listAdmins,
  addAdminHandler,
  changeAdminRoleHandler,
  removeAdminHandler
};
