
const Database = require("better-sqlite3");
const path = require("path");

// مسیر دیتابیس از تنظیمات محیطی خوانده می‌شود.
// اگر تنظیم نشده باشد، مسیر پیش‌فرض استفاده می‌شود.
const databasePath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.resolve(__dirname, "../../database/miladgold.sqlite");

// ایجاد اتصال به دیتابیس
const db = new Database(databasePath);

// تنظیمات امنیت و عملکرد SQLite
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

// نمایش مسیر دیتابیس در ترمینال
console.log("SQLite database connected:", databasePath);

module.exports = db;
