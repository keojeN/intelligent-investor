// Component test: entering salary values updates displayed bucket amounts
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

// Mock fetch so tests don't hit a real server
beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      grossSalary:       10000,
      bankNet:           6800,
      fixedCosts:        3740,
      savingsGoals:       680,
      activeInvestments:  680,
      guiltFreeSpending: 1870,
      wealthProjection:  Array.from({ length: 15 }, (_, i) => 680 * Math.pow(1.07, i + 1)),
    }),
  })
})

afterEach(() => { vi.restoreAllMocks() })

test('entering a salary and clicking Calculate shows bucket amounts', async () => {
  render(<App />)

  // Enter gross salary
  await userEvent.type(screen.getByLabelText(/gross salary/i), '10000')

  // Click Calculate
  fireEvent.click(screen.getByRole('button', { name: /calculate/i }))

  // Buckets should appear with correct values
  await waitFor(() => {
    expect(screen.getByTestId('fixedCosts')).toBeInTheDocument()
    expect(screen.getByTestId('fixedCosts')).toHaveTextContent('3,740')
    expect(screen.getByTestId('savingsGoals')).toHaveTextContent('680')
    expect(screen.getByTestId('activeInvestments')).toHaveTextContent('680')
    expect(screen.getByTestId('guiltFreeSpending')).toHaveTextContent('1,870')
  })
})

test('bank net auto-fills to 68% of gross salary', async () => {
  render(<App />)

  const grossInput  = screen.getByLabelText(/gross salary/i)
  const bankNetInput = screen.getByLabelText(/bank net/i)

  await userEvent.type(grossInput, '10000')

  // bankNet should auto-fill
  expect(bankNetInput.value).toBe('6800')
})

test('dark mode toggle switches theme class', () => {
  render(<App />)
  const toggle = screen.getByRole('button', { name: /dark/i })
  fireEvent.click(toggle)
  expect(document.querySelector('.dark')).toBeInTheDocument()
})
