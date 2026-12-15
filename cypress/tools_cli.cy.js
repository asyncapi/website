import BasePage from './pages/BasePage';
import toolsData from './fixtures/toolsPages.json';

describe('Tools - CLI', () => {
  const page = new BasePage();

  beforeEach(() => {
    page.visit(toolsData.cli.path);
  });

  it('Verifying if the CLI header is visible', () => {
    page.verifyHeadingExists(toolsData.cli.heading);
  });

  it('Verifying if CLI GitHub and Docs links work', () => {
    page.verifyButtonLink(toolsData.cli.github, 'View on Github');
    page.verifyButtonLink(toolsData.cli.docs, 'View Docs');
  });

  it('Verifying if CLI install snippet is visible', () => {
    page.verifyElementContainsText('code', toolsData.cli.install);
  });

  it('Verifying if the CLI install tabs work with the keyboard', () => {
    cy.get('[role="tablist"]')
      .first()
      .within(() => {
        cy.get('[role="tab"]').should('have.length', 5);
        cy.contains('[role="tab"]', 'npm')
          .should('have.attr', 'aria-selected', 'true')
          .and('have.attr', 'tabindex', '0')
          .focus()
          .type('{leftArrow}');
        cy.contains('[role="tab"]', 'linux').should('have.attr', 'aria-selected', 'true').and('be.focused');
        cy.focused().type('{home}{rightArrow}');
        cy.contains('[role="tab"]', 'brew').should('have.attr', 'aria-selected', 'true').and('be.focused');
        cy.contains('[role="tab"]', 'npm').should('have.attr', 'tabindex', '-1');
      });
    cy.get('[role="tabpanel"]').first().should('have.attr', 'tabindex', '0');
    page.verifyElementContainsText('code', 'brew install asyncapi');
  });
});
