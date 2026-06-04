const router = require('express').Router();
const prisma  = require('../db');
const { calculateBuckets, estimateBankNet } = require('../calculator');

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
    const profile = await prisma.financialProfile.upsert({
      where:  { name: name.trim() },
      update: { grossSalary: parseFloat(grossSalary), bankNet: net },
      create: { name: name.trim(), grossSalary: parseFloat(grossSalary), bankNet: net },
    });

    await prisma.spendingPlan.create({
      data: {
        profileId:   profile.id,
        fixedCosts:  fixedCosts,
        savings:     savingsGoals,
        investments: activeInvestments,
        guiltFree:   guiltFreeSpending,
      },
    });

    return res.status(201).json({ message: 'Profile saved', name: name.trim() });
  } catch (err) {
    console.error('Failed to save profile:', err.message);
    return res.status(500).json({ error: 'Failed to save profile' });
  }
});

router.get('/:name', async (req, res) => {
  const { name } = req.params;

  try {
    const profile = await prisma.financialProfile.findUnique({
      where:   { name },
      include: {
        spendingPlans: {
          orderBy: { createdAt: 'desc' },
          take:    1,
        },
      },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const plan = profile.spendingPlans[0];
    return res.json({
      name:              profile.name,
      grossSalary:       parseFloat(profile.grossSalary),
      bankNet:           parseFloat(profile.bankNet),
      fixedCosts:        parseFloat(plan?.fixedCosts ?? 0),
      savingsGoals:      parseFloat(plan?.savings ?? 0),
      activeInvestments: parseFloat(plan?.investments ?? 0),
      guiltFreeSpending: parseFloat(plan?.guiltFree ?? 0),
    });
  } catch (err) {
    console.error('Failed to load profile:', err.message);
    return res.status(500).json({ error: 'Failed to load profile' });
  }
});

module.exports = router;
