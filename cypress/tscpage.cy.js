import HomePage from './pages/homepage';
import TSCPage from './pages/tscpage';
import tscBoardMembers from '../config/TSC_BOARD_MEMBERS.json';
import ambesdorsList from '../config/AMBASSADORS_MEMBERS.json';

let homePage;
let tscPage;

const activeTscMembers = tscBoardMembers
  .filter((member) => Boolean(member.isTscMember))
  .map((member) => ({
    ...member,
    name: member.name || member.github,
  }));
  
  const ambassadorHandles = new Set(ambesdorsList.map((a)=>a.github?.toLowerCase()));

const ambassadorTscMembers = activeTscMembers.filter((member) =>
  ambassadorHandles.has(member.github?.toLowerCase())
);

const nonAmbassadorTscMember = activeTscMembers.find(
  (member) => !ambassadorHandles.has(member.github?.toLowerCase())
);

beforeEach(() => {
  homePage = new HomePage();
  tscPage = new TSCPage();
  homePage.visit();
  homePage.goToTSCPage();
});

afterEach(() => {
  cy.get('input[aria-label="Search TSC members"]').clear();
});

describe('TSC Page', () => {
  it('should succeed in subscribing to the newsletter', () => {
    tscPage.fillNewsletterForm('anushka', 'valid@example.com');
    tscPage.submitNewsletter();
    tscPage.getSuccessMessage().should('be.visible');
  });

  it('should show correct failure message', () => {
    tscPage.fillNewsletterForm('aditi', 'kerghjh@fhgj');
    tscPage.submitNewsletter();
    tscPage.getFailureMessage().should('be.visible');
  });

  it('verifies key links on the TSC page', () => {
    const linksToVerify = [
      {
        href: 'https://github.com/asyncapi/community/blob/master/docs/020-governance-and-policies/TSC_MEMBERSHIP.md',
        label: 'Link',
      },
      {
        href: 'https://github.com/asyncapi/community/blob/master/docs/020-governance-and-policies/CHARTER.md',
        label: 'Open Governance Model',
      },
      {
        href: 'https://www.asyncapi.com/blog/governance-motivation',
        label: 'this',
      },
    ];

    linksToVerify.forEach(({ href, label }) => {
      cy.get(`a[href="${href}"]`).contains(label).should('be.visible');
    });
  });

  it('verifies social links for selected TSC members', () => {
    const selectedMembers = activeTscMembers.slice(0, 3).map((member) => ({
      name: member.name,
      links: {
        GitHub: member.github ? 'https://www.github.com/' + member.github : undefined,
        Twitter: member.twitter ? 'https://www.twitter.com/' + member.twitter : undefined,
        Linkedin: member.linkedin ? 'https://www.linkedin.com/in/' + member.linkedin : undefined,
      },
    }));


    selectedMembers.forEach(({ name, links }) => {
      tscPage.verifyTSCMemberSocialLinks(name, links);
    });
  });


  it('verifies repo pills are clickable links to the correct GitHub repository', () => {
    const memberWithRepos = activeTscMembers.find(
      (member) => Array.isArray(member.repos) && member.repos.length > 0
    );

    memberWithRepos.repos.slice(0, 2).forEach((repo) => {
      tscPage.verifyRepoPillIsLink(memberWithRepos.name, repo);
    });
    cy.get('[data-testid="repo-pill"]').should('exist');
  });


  it('verifies +N button expands all remaining repos inline', () => {
    const memberWithMoreRepos = activeTscMembers.find(
      (member) => Array.isArray(member.repos) && member.repos.length > 2
    );

    tscPage.expandRepos(memberWithMoreRepos.name);

    cy.contains('h3', memberWithMoreRepos.name)
      .closest('[class*="rounded-xl"]')
      .within(() => {
        cy.get('[data-testid="repo-pill"]').should('have.length', memberWithMoreRepos.repos.length);
        cy.get('[data-testid="repo-expand-button"]').should('not.exist');
        cy.get('[data-testid="repo-collapse-button"]').should('be.visible');
      });
  });

  it('verifies Show less button collapses repos back to default', () => {
    const memberWithMoreRepos = activeTscMembers.find(
      (member) => Array.isArray(member.repos) && member.repos.length > 2
    );

    tscPage.expandRepos(memberWithMoreRepos.name);
    tscPage.collapseRepos(memberWithMoreRepos.name);

    cy.contains('h3', memberWithMoreRepos.name)
      .closest('[class*="rounded-xl"]')
      .within(() => {
        cy.get('[data-testid="repo-pill"]').should('have.length', 2);
        cy.get('[data-testid="repo-expand-button"]').should('be.visible');
        cy.get('[data-testid="repo-collapse-button"]').should('not.exist');
      });
  });


  it('verifies ambassador badge is shown for TSC members who are also Ambassadors', () => {
    ambassadorTscMembers.slice(0, 2).forEach(({ name, github }) => {
      tscPage.verifyAmbassadorBadge(name, github);
    });

    cy.get('input[aria-label="Search TSC members"]').clear().type(ambassadorTscMembers[0].name);
    cy.get('[data-testid="ambassador-badge"]').should('be.visible');
  });

  it('verifies ambassador filter shows only TSC members who are also Ambassadors', () => {
    tscPage.filterByAmbassador();

    cy.contains('h3', ambassadorTscMembers[0].name).should('be.visible');
    cy.contains('h3', nonAmbassadorTscMember.name).should('not.exist');

    tscPage.clearFilter();
  });

});
