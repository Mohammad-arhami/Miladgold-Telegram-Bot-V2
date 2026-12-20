
require("dotenv").config();

const db = require("./connection");
const defaultPlans = require("./seeds/001_default_plans");

try {
  // اجرای Seed و ثبت پلن‌های پیش‌فرض
  defaultPlans.run(db);

  console.log("Default plans seeded successfully.");

  // بررسی پلن‌های ثبت‌شده
  const plans = db.prepare(`
    SELECT id, name, amount_grams, price_toman, is_active
    FROM plans
    ORDER BY amount_grams ASC
  `).all();

  console.table(plans);

} catch (error) {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;

} finally {
  db.close();
}
