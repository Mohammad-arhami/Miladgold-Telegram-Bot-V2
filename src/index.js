
require("dotenv").config();

const db = require("./database/connection");
const { createBot } = require("./bot");
const { processBatch } = require("./jobs/notification.worker");
const bootstrapOwner = require("./services/owner-bootstrap.service");

const BOT_TOKEN = process.env.BOT_TOKEN;
const WORKER_INTERVAL = 5000;

if (!BOT_TOKEN) {
  throw new Error(
    "BOT_TOKEN is missing. Set it in your local .env file."
  );
}

const bot = createBot(BOT_TOKEN);

let workerTimer = null;
let workerRunning = false;
let shuttingDown = false;

async function runNotificationWorker() {
  if (workerRunning || shuttingDown) return;

  workerRunning = true;

  try {
    const results = await processBatch(bot);

    if (results.total > 0) {
      console.log("Notification worker:", results);
    }
  } catch (error) {
    console.error("Notification worker error:", error.message);
  } finally {
    workerRunning = false;
  }
}

async function start() {
  console.log("Starting Milad Gold Telegram Bot V2...");

  // شروع Polling بدون منتظر ماندن برای پایان حلقه دریافت پیام‌ها
  bot.launch()
    .then(() => {
      console.log("Telegram polling stopped.");
    })
    .catch((error) => {
      console.error("Telegram launch failed:", error.message);
      shutdown("TELEGRAM_ERROR");
    });

  console.log("Telegram polling started.");
  console.log("Milad Gold Telegram Bot V2 is running.");

  await runNotificationWorker();

  workerTimer = setInterval(
    runNotificationWorker,
    WORKER_INTERVAL
  );
}

bootstrapOwner();

async function shutdown(signal) {
  if (shuttingDown) return;

  shuttingDown = true;
  console.log(`Received ${signal}. Shutting down...`);

  if (workerTimer) {
    clearInterval(workerTimer);
  }

  try {
    bot.stop(signal);
  } catch (error) {
    console.error("Bot shutdown error:", error.message);
  }

  try {
    if (db.open) {
      db.close();
      console.log("Database connection closed.");
    }
  } catch (error) {
    console.error("Database shutdown error:", error.message);
  }

  process.exit(0);
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

start().catch(async (error) => {
  console.error("Application startup failed:", error.message);
  await shutdown("STARTUP_ERROR");
});
