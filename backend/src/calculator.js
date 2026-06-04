// calculator.js – PURE MATH ONLY. No Express, no req, no res.

function estimateBankNet(gross) {
  return parseFloat((gross * 0.68).toFixed(2));
}

function calculateBuckets(bankNet) {
  return {
    fixedCosts:        parseFloat((bankNet * 0.55).toFixed(2)),
    savingsGoals:      parseFloat((bankNet * 0.10).toFixed(2)),
    activeInvestments:  parseFloat((bankNet * 0.10).toFixed(2)),
    guiltFreeSpending: parseFloat((bankNet * 0.275).toFixed(2)),
  };
}

// Wealth projection: investment × (1.07)^n for n = 1..years
function calculateWealthProjection(investment, years = 15) {
  const clamped = Math.min(Math.max(Number(years), 1), 15);
  const result = [];
  for (let n = 1; n <= clamped; n++) {
    result.push(parseFloat((investment * Math.pow(1.07, n)).toFixed(2)));
  }
  return result;
}

function calculate(grossSalary, bankNet = null, years = 15) {
  const clampedYears = Math.min(Math.max(Number(years), 1), 15);
  const net = bankNet !== null ? bankNet : estimateBankNet(grossSalary);
  const buckets = calculateBuckets(net);
  const wealthProjection = calculateWealthProjection(buckets.activeInvestments, clampedYears);
  return { grossSalary, bankNet: net, ...buckets, wealthProjection };
}

module.exports = { calculate, calculateBuckets, calculateWealthProjection, estimateBankNet };
