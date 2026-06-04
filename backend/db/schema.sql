-- financial_profiles: one row per named profile
CREATE TABLE IF NOT EXISTS financial_profiles (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(255) UNIQUE NOT NULL,
  gross_salary NUMERIC(12, 2) NOT NULL,
  bank_net     NUMERIC(12, 2) NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- spending_plans: one row per save event (history preserved)
CREATE TABLE IF NOT EXISTS spending_plans (
  id          SERIAL PRIMARY KEY,
  profile_id  INTEGER REFERENCES financial_profiles(id) ON DELETE CASCADE,
  fixed_costs NUMERIC(12, 2),
  savings     NUMERIC(12, 2),
  investments NUMERIC(12, 2),
  guilt_free  NUMERIC(12, 2),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
