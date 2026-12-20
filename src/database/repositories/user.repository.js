
const db = require("../connection");

const findByTelegramId = db.prepare(`
  SELECT * FROM users
  WHERE telegram_id = ?
`);

const insertOrUpdate = db.prepare(`
  INSERT INTO users (
    telegram_id,
    username,
    first_name,
    last_name
  )
  VALUES (?, ?, ?, ?)
  ON CONFLICT(telegram_id) DO UPDATE SET
    username = excluded.username,
    first_name = excluded.first_name,
    last_name = excluded.last_name
`);

const findAll = db.prepare(`
  SELECT * FROM users
  ORDER BY created_at DESC
`);

function createOrUpdate(user) {
  const telegramId = String(user.telegramId);

  insertOrUpdate.run(
    telegramId,
    user.username ?? null,
    user.firstName ?? null,
    user.lastName ?? null
  );

  return findByTelegramId.get(telegramId);
}

function findById(telegramId) {
  return findByTelegramId.get(String(telegramId)) ?? null;
}

function findAllUsers() {
  return findAll.all();
}

module.exports = {
  createOrUpdate,
  findById,
  findAllUsers
};
