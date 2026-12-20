
const planRepository = require("../database/repositories/plan.repository");

// دریافت پلن‌های فعال برای نمایش به کاربر
function getAvailablePlans() {
  return planRepository.getActivePlans();
}

// دریافت اطلاعات یک پلن
function getPlan(planId) {
  if (!Number.isSafeInteger(planId) || planId <= 0) {
    throw new Error("Invalid plan ID.");
  }

  const plan = planRepository.getPlanById(planId);

  if (!plan || !plan.is_active) {
    throw new Error("Plan is unavailable.");
  }

  return plan;
}

module.exports = {
  getAvailablePlans,
  getPlan
};
