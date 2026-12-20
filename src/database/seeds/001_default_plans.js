
const plans = [
  { name: "100 گرم", amountGrams: 100, priceToman: 1000000 },
  { name: "200 گرم", amountGrams: 200, priceToman: 2000000 },
  { name: "300 گرم", amountGrams: 300, priceToman: 3000000 },
  { name: "500 گرم", amountGrams: 500, priceToman: 5000000 },
  { name: "1 کیلوگرم", amountGrams: 1000, priceToman: 10000000 },
  { name: "2 کیلوگرم", amountGrams: 2000, priceToman: 20000000 }
];

function run(db) {
  const insertPlan = db.prepare(`
    INSERT OR IGNORE INTO plans (
      name,
      amount_grams,
      price_toman
    )
    VALUES (?, ?, ?)
  `);

  const seedTransaction = db.transaction(() => {
    for (const plan of plans) {
      insertPlan.run(
        plan.name,
        plan.amountGrams,
        plan.priceToman
      );
    }
  });

  seedTransaction();
}

module.exports = { run };
