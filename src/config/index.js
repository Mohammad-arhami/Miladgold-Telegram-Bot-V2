
require("dotenv").config();

module.exports = {
  botToken: process.env.BOT_TOKEN,
  nodeEnv: process.env.NODE_ENV || "development",
  databasePath: process.env.DATABASE_PATH || "./database/miladgold.sqlite",

  support: {
    phone1: process.env.SUPPORT_PHONE_1 || "",
    phone2: process.env.SUPPORT_PHONE_2 || "",
    telegram: process.env.SUPPORT_TELEGRAM || ""
  }
};
