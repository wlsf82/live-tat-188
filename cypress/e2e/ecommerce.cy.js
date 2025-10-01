describe('E-commerce Login', () => {
  beforeEach(() => {
      cy.visit('/login')
  })

  context('Successful Login', () => {
    it('logs in successfully with valid credentials', () => {
      // Arrange
      cy.get('input[data-testid="email"]')
        .should('be.visible')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/dashboard')
      cy.contains('h1', 'Welcome Back').should('be.visible')
      cy.get('[data-testid="user-avatar"]').should('be.visible')
    })

    it('remembers user session across page reloads', () => {
      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      cy.url().should('include', '/dashboard')
      cy.reload()

      // Assert
      cy.url().should('include', '/dashboard')
      cy.get('[data-testid="user-avatar"]').should('be.visible')
    })

    it('redirects to intended page after login', () => {
      // Arrange
      cy.visit('/products/123')
      cy.url().should('include', '/login')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/products/123')
    })
  })

  context('Failed Login', () => {
    it('shows error message with invalid email', () => {
      // Act
      cy.get('input[data-testid="email"]').type('invalid@email.com')
      cy.get('input[data-testid="password"]').type('anyPassword123', { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/login')
      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Invalid email or password')
    })

    it('shows error message with invalid password', () => {
      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type('wrongPassword', { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/login')
      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Invalid email or password')
    })

    it('shows error message with empty credentials', () => {
      // Act
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/login')
      cy.get('[data-testid="email-error"]')
        .should('be.visible')
        .and('contain', 'Email is required')
      cy.get('[data-testid="password-error"]')
        .should('be.visible')
        .and('contain', 'Password is required')
    })

    it('shows error message when account is locked', () => {
      // Act
      cy.get('input[data-testid="email"]').type('locked@account.com')
      cy.get('input[data-testid="password"]').type('anyPassword123', { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.url().should('include', '/login')
      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Account is locked')
    })
  })

  context('Form Validation', () => {
    it('validates email format', () => {
      // Act
      cy.get('input[data-testid="email"]').type('invalid-email')
      cy.get('input[data-testid="password"]').click()

      // Assert
      cy.get('[data-testid="email-error"]')
        .should('be.visible')
        .and('contain', 'Please enter a valid email')
    })

    it('shows password visibility toggle', () => {
      // Arrange
      cy.get('input[data-testid="password"]').type('password123', { log: false })

      // Act
      cy.get('[data-testid="toggle-password"]')
        .should('be.visible')
        .click()

      // Assert
      cy.get('input[data-testid="password"]').should('have.attr', 'type', 'text')

      // Act
      cy.get('[data-testid="toggle-password"]').click()

      // Assert
      cy.get('input[data-testid="password"]').should('have.attr', 'type', 'password')
    })

    it('disables submit button while form is invalid', () => {
      // Assert
      cy.contains('button', 'Sign In').should('be.disabled')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))

      // Assert
      cy.contains('button', 'Sign In').should('be.disabled')

      // Act
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })

      // Assert
      cy.contains('button', 'Sign In').should('not.be.disabled')
    })
  })

  context('Additional Features', () => {
    it('navigates to forgot password page', () => {
      // Act
      cy.contains('a', 'Forgot Password?')
        .should('be.visible')
        .click()

      // Assert
      cy.url().should('include', '/forgot-password')
      cy.contains('h1', 'Reset Password').should('be.visible')
    })

    it('navigates to sign up page', () => {
      // Act
      cy.contains('a', 'Create Account')
        .should('be.visible')
        .click()

      // Assert
      cy.url().should('include', '/signup')
      cy.contains('h1', 'Create Account').should('be.visible')
    })

    it('supports social login options', () => {
      // Assert
      cy.get('[data-testid="google-login"]').should('be.visible')
      cy.get('[data-testid="facebook-login"]').should('be.visible')
    })

    it('remembers email when "Remember Me" is checked', () => {
      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.get('input[data-testid="remember-me"]').check()
      cy.contains('button', 'Sign In').click()

      cy.url().should('include', '/dashboard')
      cy.contains('a', 'Logout').click()

      // Assert
      cy.url().should('include', '/login')
      cy.get('input[data-testid="email"]').should('have.value', Cypress.env('USERNAME'))
    })
  })

  context('API Integration', () => {
    it('makes correct API call on login', () => {
      // Arrange
      cy.intercept('POST', '**/api/auth/login').as('loginRequest')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.wait('@loginRequest').then(({ request, status }) => {
        expect(status).to.equal(200)
        expect(request.body).to.have.property('email', Cypress.env('USERNAME'))
        expect(request.body).to.have.property('password')
      })

      cy.url().should('include', '/dashboard')
    })

    it('handles API timeout gracefully', () => {
      // Arrange
      cy.intercept('POST', '**/api/auth/login', {
        delay: 30000,
        statusCode: 408,
        body: { error: 'Request timeout' }
      }).as('loginTimeout')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Request timeout')
    })

    it('handles server error gracefully', () => {
      // Arrange
      cy.intercept('POST', '**/api/auth/login', {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('serverError')

      // Act
      cy.get('input[data-testid="email"]').type(Cypress.env('USERNAME'))
      cy.get('input[data-testid="password"]').type(Cypress.env('PASSWORD'), { log: false })
      cy.contains('button', 'Sign In').click()

      // Assert
      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'Something went wrong')
    })
  })
})
