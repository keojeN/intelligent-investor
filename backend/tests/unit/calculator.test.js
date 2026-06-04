// Unit Tests - calculator.js
// Runs WITHOUT a server or database. npm run test:unit

const {
  estimateBankNet,
  calculateBuckets,
  calculateWealthProjection,
  calculate,
} = require('../../src/calculator');

// --- estimateBankNet ---
describe('estimateBankNet', () => {
  test('10000 gross -> 6800 net', () => {
    expect(estimateBankNet(10000)).toBe(6800.00);
  });

  test('gross 0 -> 0', () => {
    expect(estimateBankNet(0)).toBe(0);
  });

  test('rounds to 2 decimal places', () => {
    expect(estimateBankNet(9999)).toBe(parseFloat((9999 * 0.68).toFixed(2)));
  });
});

// --- calculateBuckets ---
describe('calculateBuckets', () => {
  test('fixedCosts is 55%', () => {
    expect(calculateBuckets(10000).fixedCosts).toBe(5500);
  });

  test('savingsGoals is 10%', () => {
    expect(calculateBuckets(10000).savingsGoals).toBe(1000);
  });

  test('activeInvestments is 10%', () => {
    expect(calculateBuckets(10000).activeInvestments).toBe(1000);
  });

  test('guiltFreeSpending is 27.5%', () => {
    expect(calculateBuckets(10000).guiltFreeSpending).toBe(2750);
  });

  test('returns all 4 keys', () => {
    const b = calculateBuckets(1000);
    ['fixedCosts', 'savingsGoals', 'activeInvestments', 'guiltFreeSpending']
      .forEach(k => expect(b).toHaveProperty(k));
  });

  test('all values are non-negative for positive input', () => {
    const b = calculateBuckets(5000);
    Object.values(b).forEach(v => expect(v).toBeGreaterThanOrEqual(0));
  });
});

// --- calculateWealthProjection ---
describe('calculateWealthProjection', () => {
  test('returns array of correct length', () => {
    expect(calculateWealthProjection(500, 10)).toHaveLength(10);
    expect(calculateWealthProjection(500, 15)).toHaveLength(15);
  });

  test('values grow monotonically over time', () => {
    const proj = calculateWealthProjection(1000, 5);
    for (let i = 1; i < proj.length; i++) {
      expect(proj[i]).toBeGreaterThan(proj[i - 1]);
    }
  });

  test('formula: investment × (1.07)^n for year 1', () => {
    expect(calculateWealthProjection(1000, 1)[0]).toBeCloseTo(1070, 1);
  });

  test('formula: investment × (1.07)^n for year 2', () => {
    expect(calculateWealthProjection(1000, 2)[1]).toBeCloseTo(1144.9, 0);
  });

  test('zero investment returns zeros', () => {
    calculateWealthProjection(0, 5).forEach(v => expect(v).toBe(0));
  });

  test('clamps years > 15 to 15', () => {
    expect(calculateWealthProjection(500, 20)).toHaveLength(15);
  });

  test('clamps years < 1 to 1', () => {
    expect(calculateWealthProjection(500, 0)).toHaveLength(1);
  });
});

// --- calculate (master function) ---
describe('calculate', () => {
  test('returns correct shape', () => {
    const r = calculate(10000);
    ['grossSalary', 'bankNet', 'fixedCosts', 'savingsGoals',
     'activeInvestments', 'guiltFreeSpending', 'wealthProjection']
      .forEach(k => expect(r).toHaveProperty(k));
    expect(Array.isArray(r.wealthProjection)).toBe(true);
  });

  test('auto-calculates bankNet from grossSalary', () => {
    expect(calculate(10000).bankNet).toBe(6800);
  });

  test('accepts explicit bankNet override', () => {
    expect(calculate(10000, 5000).bankNet).toBe(5000);
  });

  test('defaults to 15 years', () => {
    expect(calculate(10000).wealthProjection).toHaveLength(15);
  });

  test('clamps years > 15 to 15', () => {
    expect(calculate(10000, null, 20).wealthProjection).toHaveLength(15);
  });

  test('clamps years < 1 to 1', () => {
    expect(calculate(10000, null, 0).wealthProjection).toHaveLength(1);
  });
});
