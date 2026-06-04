// routes/profiles.js – POST /api/profiles, GET /api/profiles/:name
const router = require('express').Router();
const pool   = require('../db');
const { calculateBuckets, estimateBankNet } = require('../calculator');

// POST /api/profiles – save a financial profile
router.post('/', async (req, res) => {
  const { name, grossSalary, bankNet } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'name is required' });
  }
  if (!grossSalary || isNaN(grossSalary) || Number(grossSalary) <= 0) {
    return res.status(400).json({ error: 'grossSalary must be a positive number' });
  }

  const net = bankNet ? parseFloat(bankNet) : estimateBankNet(parseFloat(grossSalary));
  const { fixedCosts, savingsGoals, activeInvestments, guiltFreeSpending } = calculateBuckets(net);

  try {
    const profileResult = await pool.query(
      `INSERT INTO financial_profiles (name, gross_salary, bank_net)
       VALUES ($1, $2, $3)
       ON CONFLICT (name) DO UPDATE SET gross_salary = $2, bank_net = $3
       RETURNING id`,
      [name.trim(), parseFloat(grossSalary), net]
    );
    const profileId = profileResult.rows[0].id;

    await pool.query(
      `INSERT INTO spending_plans (profile_id, fixed_costs, savings, investments, guilt_free)
       VALUES ($1, $2, $3, $4, $5)`,
      [profileId, fixedCosts, savingsGoals, activeInvestments, guiltFreeSpending]
    );

    return res.status(201).json({ message: 'Profile saved', name: name.trim() });
  } catch (err) {
    console.error('Failed to save profile:', err.message);
    return res.status(500).json({ error: 'Failed to save profile' });
  }
});

// GET /api/profiles/:name – load a saved profile
router.get('/:name', async (req, res) => {
  const { name } = req.params;

  try {
    const result = await pool.query(
      `SELECT fp.name, fp.gross_salary, fp.bank_net,
              sp.fixed_costs, sp.savings, sp.investments, sp.guilt_free
       FROM financial_profiles fp
       LEFT JOIN spending_plans sp ON sp.profile_id = fp.id
       WHERE fp.name = $1
       ORDER BY sp.created_at DESC
       LIMIT 1`,
      [name]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const row = result.rows[0];
    return res.json({
      name:              row.name,
      grossSalary:       parseFloat(row.gross_salary),
      bankNet:           parseFloat(row.bank_net),
      fixedCosts:        parseFloat(row.fixed_costs),
      savingsGoals:      parseFloat(row.savings),
      activeInvestments: parseFloat(row.investments),
      guiltFreeSpending: parseFloat(row.guilt_free),
    });
  } catch (err) {
    console.error('Failed to load profile:', err.message);
    return res.status(500).json({ error: 'Failed to load profile' });
  }
});

module.exports = router;
