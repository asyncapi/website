import Header from './pages/header';

describe('Header Links Validation', () => {
  const header = new Header();

  beforeEach(() => {
    header.visit();
  });

  it('Verifying if user hovers over Docs dropdown and sees the dropdown', () => {
    header.verifyDocsDropdown();
  });

  it('Verifying if user hovers over Tools dropdown and sees the dropdown', () => {
    header.verifyToolsDropdown();
  });

  it('Verifying if user hovers over Community dropdown and sees the dropdown', () => {
    header.verifyCommunityDropdown();
  });
});

describe('Mobile navigation responsiveness', () => {
  const header = new Header();
  const viewportWidths = [320, 346, 360, 374, 375, 390];

  viewportWidths.forEach((width) => {
    it(`keeps mobile navigation controls visible at ${width}px`, () => {
      cy.viewport(width, 720);
      header.visit();

      cy.get('[aria-label="Open Menu"]').click();

      cy.get('[data-testid="MobileNav-Logo"]').should('be.visible');
      cy.get('[aria-label="Open Search"]').should('be.visible');
      cy.get('[aria-label="Close menu"]').should('be.visible');

      cy.get('[aria-label="Close menu"]').then(($closeButton) => {
        const closeRect = $closeButton[0].getBoundingClientRect();
        const menuRect = $closeButton[0]
          .closest('.mx-2')
          .getBoundingClientRect();

        expect(closeRect.right).to.be.at.most(menuRect.right + 2);
        expect(closeRect.left).to.be.at.least(menuRect.left - 2);
      });
    });
  });

  it('opens and closes mobile navigation using the menu controls', () => {
    cy.viewport(320, 720);
    header.visit();

    cy.get('[aria-label="Open Menu"]').should('be.visible').click();

    cy.get('[aria-label="Close menu"]').should('be.visible');

    cy.get('[aria-label="Close menu"]').click();
    cy.get('[aria-label="Open Menu"]').should('be.visible');

    cy.get('[aria-label="Open Menu"]').click();
    cy.get('[aria-label="Close menu"]').should('be.visible');

    cy.get('[aria-label="Close menu"]').click();
    cy.get('[aria-label="Open Menu"]').should('be.visible');
  });

  it('shows the correct menu icon based on navigation state', () => {
    cy.viewport(320, 720);
    header.visit();

    cy.get('[aria-label="Open Menu"]').should('be.visible');
    cy.get('[aria-label="Close menu"]').should('not.exist');

    cy.get('[aria-label="Open Menu"]').click();

    cy.get('[aria-label="Open Menu"]').should('not.be.visible');
    cy.get('[aria-label="Close menu"]').should('be.visible');

    cy.get('[aria-label="Close menu"]').click();

    cy.get('[aria-label="Open Menu"]').should('be.visible');
    cy.get('[aria-label="Close menu"]').should('not.exist');
  });
});
