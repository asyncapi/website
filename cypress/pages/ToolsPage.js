import BasePage from './BasePage';

class ToolsPage extends BasePage {
  visitToolsPage() {
    super.visit('/tools');
  }

  verifyPageLoaded() {
    this.verifyHeadingExists('Tools');
  }

  verifyHeader() {
    this.verifyPageLoaded();
  }

  /**
   * @param {string} url
   * @param {string} label
   */
  getLink(url, label) {
    return cy
      .get(`a[href="${CSS.escape(url)}"]`)
      .filter((_index, element) => element.textContent?.trim() === label)
      .should('have.length', 1)
      .scrollIntoView()
      .should('be.visible')
      .and('have.attr', 'href', url)
      .and('have.attr', 'target', '_blank')
      .and('have.attr', 'rel', 'noreferrer')
      .should(($link) => {
        expect($link.text().trim()).to.equal(label);
      });
  }

  /**
   * @param {string} categoryName
   * @param {string} url
   * @param {string} heading
   * @param {'website' | 'docs' | 'repo' | 'github'} linkType
   * @param {string} [repositoryUrl]
   */
  verifyToolLink(categoryName, url, heading, linkType, repositoryUrl) {
    /** @type {URL} */
    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch (error) {
      throw new Error(`Invalid tool URL for ${categoryName} / ${heading}: ${url}`, { cause: error });
    }

    const isGithub = parsedUrl.host === 'github.com';
    const linkDetails = {
      website: { label: 'Visit Website', testId: 'ToolsCard-websiteUrl' },
      docs: { label: 'Visit Docs', testId: 'ToolsCard-docsUrl' },
      repo: { label: isGithub ? 'View Github' : 'View Source Code', testId: isGithub ? 'ToolsCard-repoUrl' : null },
      github: { label: isGithub ? 'View Github' : 'View Source Code', testId: isGithub ? 'ToolsCard-repoUrl' : null }
    };
    const { label, testId } = linkDetails[linkType];

    return cy
      .get(`[data-testid="ToolsList-main"] [id="${CSS.escape(categoryName)}"]`)
      .should('have.length', 1)
      .find('.rounded-xl.border.shadow-md')
      .filter((_index, card) => {
        const $card = Cypress.$(card);
        const hasHeading = $card
          .find('h2')
          .toArray()
          .some((element) => element.textContent?.trim() === heading);
        const hasLink = $card
          .find('a')
          .toArray()
          .some(
            (element) =>
              element.getAttribute('href') === url &&
              (testId ? element.getAttribute('data-testid') === testId : element.textContent?.trim() === label)
          );

        const hasRepository =
          !repositoryUrl ||
          $card
            .find('a')
            .toArray()
            .some((element) => element.getAttribute('href') === repositoryUrl);

        return hasHeading && hasLink && hasRepository;
      })
      .should('have.length.greaterThan', 0)
      .each(($card) => {
        cy.wrap($card).within(() => {
          const selector = testId ? `a[data-testid="${testId}"]` : `a[href="${CSS.escape(url)}"]`;

          cy.get(selector)
            .filter((_index, element) => element.textContent?.trim() === label)
            .should('have.length', 1)
            .should('have.attr', 'href', url);
          this.getLink(url, label);
        });
      });
  }
}
export default ToolsPage;
