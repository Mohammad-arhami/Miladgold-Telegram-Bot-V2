
const adminRepository = require(
  "../database/repositories/admin.repository"
);

// دریافت فهرست مدیران
function getAdmins(actorTelegramId) {
  const actor = adminRepository.findById(actorTelegramId);

  if (!actor || actor.role !== "owner") {
    throw new Error("Only an owner can view admin management.");
  }

  return adminRepository.findAllAdmins();
}

// اضافه کردن مدیر جدید
function addAdmin(actorTelegramId, targetTelegramId, role) {
  return adminRepository.addAdmin(
    targetTelegramId,
    role,
    actorTelegramId
  );
}

// تغییر نقش مدیر
function changeAdminRole(actorTelegramId, targetTelegramId, newRole) {
  return adminRepository.changeRole(
    targetTelegramId,
    newRole,
    actorTelegramId
  );
}

// حذف مدیر
function removeAdmin(actorTelegramId, targetTelegramId) {
  return adminRepository.removeAdmin(
    targetTelegramId,
    actorTelegramId
  );
}

module.exports = {
  getAdmins,
  addAdmin,
  changeAdminRole,
  removeAdmin
};
