// routes/calculate.js – POST /api/calculate
const router      = require('express').Router();
const { calculate } = require('../calculator');

router.post('/', async (req, res) => {
  const { grossSalary, bankNet, years } = req.body;

  if (!grossSalary || isNaN(grossSalary) || Number(grossSalary) <= 0) {
    return res.status(400).json({ error: 'grossSalary must be a positive number' });
  }

  const parsedYears = (years === undefined || years === null || years === '')
    ? 15
    : parseInt(years, 10);

  if (isNaN(parsedYears) || parsedYears < 1 || parsedYears > 15) {
    return res.status(400).json({ error: 'years must be between 1 and 15' });
  }

  const result = calculate(
    parseFloat(grossSalary),
    bankNet ? parseFloat(bankNet) : null,
    parsedYears
  );

  return res.status(200).json(result);
});

module.exports = router;
