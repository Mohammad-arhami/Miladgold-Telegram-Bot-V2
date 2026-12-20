
const db = require("../connection");

const findById = db.prepare(`
  SELECT * FROM plans
  WHERE id = ?
`);

const findAllActive = db.prepare(`
  SELECT * FROM plans
  WHERE is_active = 1
  ORDER BY amount_grams ASC
`);

const insertPlan = db.prepare(`
  INSERT INTO plans (name, amount_grams, price_toman)
  VALUES (?, ?, ?)
`);

const updatePrice = db.prepare(`
  UPDATE plans
  SET price_toman = ?,
      updated_at = datetime('now')
  WHERE id = ?
`);

const setActive = db.prepare(`
  UPDATE plans
  SET is_active = ?
  WHERE id = ?
`);

function createPlan(name, amountGrams, priceToman) {
  if (!name || !Number.isSafeInteger(amountGrams) ||
      amountGrams <= 0 ||
      !Number.isSafeInteger(priceToman) ||
      priceToman < 0) {
    throw new Error("Invalid plan data.");
  }

  const result = insertPlan.run(name, amountGrams, priceToman);

  return findById.get(result.lastInsertRowid);
}

function getPlanById(id) {
  return findById.get(id) ?? null;
}

function getActivePlans() {
  return findAllActive.all();
}

function changePrice(id, priceToman) {
  if (!Number.isSafeInteger(priceToman) || priceToman < 0) {
    throw new Error("Invalid plan price.");
  }

  return updatePrice.run(priceToman, id).changes > 0;
}

function changeStatus(id, active) {
  return setActive.run(active ? 1 : 0, id).changes > 0;
}

module.exports = {
  createPlan,
  getPlanById,
  getActivePlans,
  changePrice,
  changeStatus
};
