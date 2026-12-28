import toolsData from '../config/tools.json';
import ToolsPage from './pages/ToolsPage';

/** @typedef {{ title: string, links: { websiteUrl?: string, repoUrl?: string, docsUrl?: string } }} Tool */
/** @typedef {{ toolsList: Tool[] }} ToolCategory */

/** @type {{ field: 'websiteUrl' | 'repoUrl' | 'docsUrl', type: 'website' | 'repo' | 'docs' }[]} */
const linkTypes = [
  { field: 'websiteUrl', type: 'website' },
  { field: 'repoUrl', type: 'repo' },
  { field: 'docsUrl', type: 'docs' }
];

/** @type {[string, ToolCategory][]} */
const categories = Object.entries(toolsData);

describe('Tools Page E2E Tests', () => {
  const toolsPage = new ToolsPage();

  before(() => {
    expect(categories, 'catalogue categories').to.have.length.greaterThan(0);

    const linkCount = categories.reduce((total, [categoryName, category]) => {
      expect(category, categoryName).to.be.an('object');
      expect(category.toolsList, `${categoryName} toolsList`).to.be.an('array');

      return (
        total +
        category.toolsList.reduce((count, tool) => {
          expect(tool.title, `${categoryName} tool title`).to.be.a('string').and.not.be.empty;
          expect(tool.links, `${categoryName} / ${tool.title} links`).to.be.an('object');

          return (
            count +
            linkTypes.filter(({ field }) => {
              const url = tool.links[field];

              if (url === undefined) return false;
              expect(url, `${tool.title} ${field}`).to.be.a('string');

              return url.length > 0;
            }).length
          );
        }, 0)
      );
    }, 0);

    expect(linkCount, 'catalogue link coverage').to.be.greaterThan(0);
  });

  it('contains a nonempty tools catalogue', () => {
    expect(categories, 'catalogue categories').to.have.length.greaterThan(0);
  });

  categories.forEach(([categoryName, category]) => {
    if (!Array.isArray(category?.toolsList) || category.toolsList.length === 0) return;

    it(`verifies all tool links in ${categoryName}`, () => {
      toolsPage.visitToolsPage();
      toolsPage.verifyPageLoaded();

      const verifiedLinks = category.toolsList.reduce((count, tool) => {
        return (
          count +
          linkTypes.filter(({ field, type }) => {
            const url = tool.links[field];

            if (url === undefined || url === '') return false;
            toolsPage.verifyToolLink(categoryName, url, tool.title, type, tool.links.repoUrl);

            return true;
          }).length
        );
      }, 0);

      expect(verifiedLinks, `${categoryName} verified links`).to.be.greaterThan(0);
    });
  });
});
