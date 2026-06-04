describe('Intelligent Investor App', () => {

  beforeEach(() => {
    cy.visit('/')
  })

  it('loads the page with the correct title', () => {
    cy.contains('h1', 'Intelligent Investor')
    cy.get('#grossSalary').should('exist')
    cy.get('#bankNet').should('exist')
    cy.get('.btn-primary').contains('Calculate')
  })

  it('auto-fills bank net when gross salary is entered', () => {
    cy.get('#grossSalary').type('10000')
    cy.get('#bankNet').should('have.value', '6800')
  })

  it('shows results after clicking Calculate', () => {
    cy.intercept('POST', '/api/calculate', {
      statusCode: 200,
      body: {
        grossSalary: 10000,
        bankNet: 6800,
        fixedCosts: 3740,
        savingsGoals: 680,
        activeInvestments: 680,
        guiltFreeSpending: 1700,
        wealthProjection: Array.from({ length: 15 }, (_, i) => 680 * (i + 1)),
      },
    }).as('calculate')

    cy.get('#grossSalary').type('10000')
    cy.get('.btn-primary').click()
    cy.wait('@calculate')

    cy.get('[data-testid="bucket-display"]').should('be.visible')
  })

  it('shows an error when Calculate is clicked with no salary', () => {
    cy.intercept('POST', '/api/calculate', {
      statusCode: 400,
      body: { error: 'grossSalary must be a positive number' },
    }).as('badCalculate')

    cy.get('.btn-primary').click()
    cy.wait('@badCalculate')

    cy.get('.error').should('be.visible')
  })

  it('toggles dark mode', () => {
    cy.get('.app').should('have.class', 'light')
    cy.get('.mode-toggle').click()
    cy.get('.app').should('have.class', 'dark')
    cy.get('.mode-toggle').click()
    cy.get('.app').should('have.class', 'light')
  })

})
