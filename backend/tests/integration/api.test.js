// Integration Tests - Express HTTP routes
// Uses supertest. Database is mocked. npm run test:integration

const request = require('supertest');
const app     = require('../../src/app');

jest.mock('../../src/db', () => ({
  query: jest.fn().mockResolvedValue({ rows: [{ '?column?': 1, id: 1 }] }),
}));

// --- GET /health ---
describe('GET /health', () => {
  test('returns 200 with status ok and db connected', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });
});

// --- POST /api/calculate ---
describe('POST /api/calculate', () => {
  test('valid input returns 200 with correct shape', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ grossSalary: 10000, years: 5 });

    expect(res.status).toBe(200);
    expect(res.body.grossSalary).toBe(10000);
    expect(res.body.bankNet).toBe(6800);
    expect(res.body).toHaveProperty('fixedCosts');
    expect(res.body).toHaveProperty('wealthProjection');
    expect(res.body.wealthProjection).toHaveLength(5);
  });

  test('missing grossSalary returns 400', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ years: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/grossSalary/);
  });

  test('negative grossSalary returns 400', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ grossSalary: -500 });
    expect(res.status).toBe(400);
  });

  test('years out of range (> 15) returns 400', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ grossSalary: 10000, years: 20 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/years/);
  });

  test('years defaults to 15 when omitted', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ grossSalary: 10000 });
    expect(res.status).toBe(200);
    expect(res.body.wealthProjection).toHaveLength(15);
  });

  test('explicit bankNet overrides auto-calculation', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ grossSalary: 10000, bankNet: 5000, years: 3 });
    expect(res.status).toBe(200);
    expect(res.body.bankNet).toBe(5000);
  });
});

// --- POST /api/profiles ---
describe('POST /api/profiles', () => {
  test('valid profile returns 201', async () => {
    const res = await request(app)
      .post('/api/profiles')
      .send({ name: 'test-user', grossSalary: 10000 });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('test-user');
  });

  test('missing name returns 400', async () => {
    const res = await request(app)
      .post('/api/profiles')
      .send({ grossSalary: 10000 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/name/);
  });

  test('missing grossSalary returns 400', async () => {
    const res = await request(app)
      .post('/api/profiles')
      .send({ name: 'test-user' });
    expect(res.status).toBe(400);
  });

  test('accepts optional bankNet', async () => {
    const res = await request(app)
      .post('/api/profiles')
      .send({ name: 'test-user', grossSalary: 10000, bankNet: 7000 });
    expect(res.status).toBe(201);
  });
});

// --- GET /api/profiles/:name ---
describe('GET /api/profiles/:name', () => {
  beforeEach(() => {
    const pool = require('../../src/db');
    pool.query.mockResolvedValue({
      rows: [{
        name: 'test-user',
        gross_salary: '10000',
        bank_net: '6800',
        fixed_costs: '3740',
        savings: '680',
        investments: '680',
        guilt_free: '1870',
      }],
    });
  });

  test('existing profile returns 200 with data', async () => {
    const res = await request(app).get('/api/profiles/test-user');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('test-user');
    expect(res.body.grossSalary).toBe(10000);
    expect(res.body).toHaveProperty('fixedCosts');
  });

  test('unknown profile returns 404', async () => {
    const pool = require('../../src/db');
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/api/profiles/nobody');
    expect(res.status).toBe(404);
  });
});
