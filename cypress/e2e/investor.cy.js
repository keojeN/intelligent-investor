// E2E: Input salary → view buckets → view chart

describe('Intelligent Investor – full user flow', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('loads the home page', () => {
    cy.contains('Intelligent Investor').should('be.visible')
    cy.get('#grossSalary').should('exist')
    cy.get('#bankNet').should('exist')
  })

  it('auto-fills bank net when gross salary is entered', () => {
    cy.get('#grossSalary').type('10000')
    cy.get('#bankNet').should('have.value', '6800')
  })

  it('shows all four spending buckets after Calculate', () => {
    cy.get('#grossSalary').type('10000')
    cy.contains('button', 'Calculate').click()

    cy.get('[data-testid="fixedCosts"]',        { timeout: 8000 }).should('be.visible')
    cy.get('[data-testid="savingsGoals"]').should('be.visible')
    cy.get('[data-testid="activeInvestments"]').should('be.visible')
    cy.get('[data-testid="guiltFreeSpending"]').should('be.visible')
  })

  it('displays the wealth chart after Calculate', () => {
    cy.get('#grossSalary').type('10000')
    cy.contains('button', 'Calculate').click()

    cy.contains('15-Year Wealth Projection', { timeout: 8000 }).should('be.visible')
    cy.get('.recharts-line').should('exist')
  })

  it('return rate slider updates the chart subtitle', () => {
    cy.get('#grossSalary').type('10000')
    cy.contains('button', 'Calculate').click()

    cy.contains('15-Year Wealth Projection', { timeout: 8000 })
    cy.get('input[type="range"]').first().invoke('val', 10).trigger('change')
    cy.contains('10%').should('be.visible')
  })

  it('dark mode toggle changes theme', () => {
    cy.contains('button', /dark/i).click()
    cy.get('.dark').should('exist')
    cy.contains('button', /light/i).click()
    cy.get('.light').should('exist')
  })
})
