/* eslint-disable max-classes-per-file -- Independent assertion, Cypress chain, and page doubles. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

import toolsData from '../../config/tools.json';

interface ElementStub {
  textContent: string;
  getAttribute: (name: string) => string | null;
  headings?: ElementStub[];
  links?: ElementStub[];
}

interface PageContract {
  visitToolsPage: () => void;
  verifyPageLoaded: () => void;
  verifyHeadingExists: (heading: string) => void;
  getLink: (url: string, label: string) => unknown;
  verifyToolLink: (category: string, url: string, heading: string, type: string) => unknown;
}

interface PageConstructor {
  new (): PageContract;
}

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8');
const stripImports = (source: string): string => source.replace(/^import .*;\r?\n/gm, '');

class Assertion {
  constructor(
    private value: unknown,
    private negated = false
  ) {}

  get to(): Assertion {
    return this;
  }

  get be(): Assertion {
    return this;
  }

  get have(): Assertion {
    return this;
  }

  get and(): Assertion {
    return this;
  }

  get not(): Assertion {
    return new Assertion(this.value, true);
  }

  get length(): Assertion {
    expect(Array.isArray(this.value) || typeof this.value === 'string').toBe(true);

    return new Assertion((this.value as string | unknown[]).length);
  }

  get empty(): Assertion {
    const { length } = this.value as string | unknown[];

    expect(length === 0).toBe(!this.negated);

    return this;
  }

  a(type: string): Assertion {
    expect(Array.isArray(this.value) ? 'array' : typeof this.value).toBe(type);
    if (type === 'object') expect(this.value).not.toBeNull();

    return this;
  }

  an(type: string): Assertion {
    return this.a(type);
  }

  greaterThan(minimum: number): void {
    expect(this.value).toBeGreaterThan(minimum);
  }

  equal(expected: unknown): void {
    expect(this.value).toEqual(expected);
  }
}

const assertion = (value: unknown): Assertion => new Assertion(value);
const element = (text: string, attributes: Record<string, string> = {}): ElementStub => ({
  textContent: text,
  getAttribute: (name: string) => attributes[name] ?? null
});

class Chain {
  constructor(
    readonly elements: ElementStub[],
    private scope: (elements: ElementStub[]) => void
  ) {}

  find(selector: string): Chain {
    const values = this.elements.flatMap((item) => {
      if (selector === 'h2') return item.headings ?? [];
      if (selector === 'a') return item.links ?? [];
      expect(selector).toBe('.rounded-xl.border.shadow-md');

      return item.links ?? [];
    });

    return new Chain(values, this.scope);
  }

  toArray(): ElementStub[] {
    return this.elements;
  }

  text(): string {
    return this.elements.map((item) => item.textContent).join('');
  }

  filter(predicate: (index: number, item: ElementStub) => boolean): Chain {
    return new Chain(
      this.elements.filter((item, index) => predicate(index, item)),
      this.scope
    );
  }

  should(check: string | ((chain: Chain) => void), ...args: unknown[]): Chain {
    if (typeof check === 'function') check(this);
    else if (check === 'have.length') expect(this.elements).toHaveLength(args[0] as number);
    else if (check === 'have.length.greaterThan') expect(this.elements.length).toBeGreaterThan(args[0] as number);
    else if (check === 'have.attr') {
      this.elements.forEach((item) => expect(item.getAttribute(args[0] as string)).toBe(args[1]));
    } else expect(check).toBe('be.visible');

    return this;
  }

  and(check: string, ...args: unknown[]): Chain {
    return this.should(check, ...args);
  }

  scrollIntoView(): Chain {
    return this;
  }

  each(callback: (item: ElementStub) => void): Chain {
    this.elements.forEach(callback);

    return this;
  }

  within(callback: () => void): Chain {
    this.scope(this.elements.flatMap((item) => item.links ?? []));
    callback();

    return this;
  }
}

/** Loads the real page classes with a synchronous Cypress command double. */
function loadPage(type: string, url: string, label: string, testId?: string) {
  const attributes = {
    href: url,
    target: '_blank',
    rel: 'noreferrer',
    ...(testId ? { 'data-testid': testId } : {})
  };
  const link = element(label, attributes);
  const exact = {
    ...element(''),
    headings: [element('  Generator  ')],
    links: [link]
  };
  const partial = {
    ...element(''),
    headings: [element('Generator Extra')],
    links: [link]
  };
  const otherLinkType = {
    ...element(''),
    headings: [element('Generator')],
    links: [element('Other label', { ...attributes, 'data-testid': 'Other-link-type' })]
  };
  let scope: ElementStub[] = [exact, partial, otherLinkType];
  const selectors: string[] = [];
  const setScope = (items: ElementStub[]): void => {
    items.forEach((item) => {
      if (item.headings) expect(item.headings.map((heading) => heading.textContent.trim())).toEqual(['Generator']);
    });
    scope = items;
  };
  const chain = (items: ElementStub[]): Chain => new Chain(items, setScope);
  const cy = {
    get: (selector: string): Chain => {
      selectors.push(selector);
      if (selector.startsWith('[data-testid="ToolsList-main"]')) {
        return chain([{ ...element(''), links: [exact, partial, otherLinkType] }]);
      }
      const match = selector.match(/^a\[(href|data-testid)="(.*)"\]$/);

      expect(match).not.toBeNull();

      return chain(scope.filter((item) => item.getAttribute(match![1]) === match![2]));
    },
    wrap: (item: ElementStub): Chain => chain([item])
  };
  const source = `${stripImports(read('cypress/pages/BasePage.js')).replace('export default BasePage;', '')}\n${stripImports(
    read('cypress/pages/ToolsPage.js')
  ).replace('export default ToolsPage;', '')}\n({ ToolsPage, BasePage });`;
  const classes = runInNewContext(source, {
    cy,
    Cypress: { $: (item: ElementStub) => chain([item]) },
    CSS: { escape: (value: string) => value },
    URL,
    expect: assertion
  }) as { ToolsPage: PageConstructor; BasePage: PageConstructor };
  const page = new classes.ToolsPage();

  return { page, classes, selectors, link, attributes, type };
}

/** Executes the real spec registration, hooks, and test bodies. */
function executeCatalogue(catalogue: unknown) {
  const hooks: (() => void)[] = [];
  const tests: { name: string; body: () => void }[] = [];
  const verifyToolLink = jest.fn();
  const visitToolsPage = jest.fn();

  class ToolsPage {
    visitToolsPage = visitToolsPage;

    verifyToolLink = verifyToolLink;

    verifyPageLoaded = jest.fn();
  }

  runInNewContext(stripImports(read('cypress/toolspage.cy.js')), {
    toolsData: catalogue,
    ToolsPage,
    expect: assertion,
    describe: (_name: string, body: () => void) => body(),
    before: (body: () => void) => hooks.push(body),
    it: (name: string, body: () => void) => tests.push({ name, body })
  });
  expect(tests.length).toBeGreaterThan(0);
  hooks.forEach((body) => body());
  tests.forEach(({ body }) => body());

  return { tests, verifyToolLink, visitToolsPage };
}

describe('Tools page Cypress regression coverage', () => {
  it.each([
    ['website', 'https://example.com', 'Visit Website', 'ToolsCard-websiteUrl'],
    ['docs', 'https://example.com/docs', 'Visit Docs', 'ToolsCard-docsUrl'],
    ['repo', 'https://github.com/example/tool', 'View Github', 'ToolsCard-repoUrl'],
    ['repo', 'https://gitlab.com/example/tool', 'View Source Code', undefined]
  ])('verifies %s links at %s with exact card and link contracts', (type, url, label, testId) => {
    const { page, classes, selectors, link } = loadPage(type!, url!, label!, testId);

    expect(page).toBeInstanceOf(classes.BasePage);
    expect(typeof page.verifyHeadingExists).toBe('function');
    const heading = jest.spyOn(page, 'verifyHeadingExists').mockImplementation(() => {});

    page.verifyPageLoaded();
    expect(heading).toHaveBeenCalledWith('Tools');
    expect(() => page.verifyToolLink('Code Generators', url!, 'Generator', type!)).not.toThrow();
    expect(selectors[0]).toBe('[data-testid="ToolsList-main"] [id="Code Generators"]');
    expect(selectors).toContain(testId ? `a[data-testid="${testId}"]` : `a[href="${url}"]`);
    expect(typeof page.getLink).toBe('function');
    link.textContent = 'Wrong label';
    expect(() => page.verifyToolLink('Code Generators', url!, 'Generator', type!)).toThrow();
  });

  it.each(['href', 'target', 'rel'])('rejects an incorrect %s attribute', (attribute) => {
    const { page, attributes } = loadPage('website', 'https://example.com', 'Visit Website', 'ToolsCard-websiteUrl');

    attributes[attribute as keyof typeof attributes] = 'incorrect';
    expect(() => page.verifyToolLink('Code Generators', 'https://example.com', 'Generator', 'website')).toThrow();
  });

  it('rejects partial title matches', () => {
    const { page } = loadPage('website', 'https://example.com', 'Visit Website', 'ToolsCard-websiteUrl');

    expect(() => page.verifyToolLink('Code Generators', 'https://example.com', 'Gener', 'website')).toThrow();
  });

  it('rejects malformed URLs with a contextual error', () => {
    const { page } = loadPage('repo', 'https://example.com', 'View Source Code');

    expect(() => page.verifyToolLink('Code Generators', 'invalid', 'Generator', 'repo')).toThrow('Invalid tool URL');
  });

  it('registers every nonempty category and verifies all catalogue links', () => {
    const { tests, verifyToolLink, visitToolsPage } = executeCatalogue(toolsData);
    const categories = Object.entries(toolsData).filter(([, value]) => value.toolsList.length > 0);
    const countField = (field: 'websiteUrl' | 'repoUrl' | 'docsUrl'): number =>
      categories.reduce(
        (total, [, category]) =>
          total +
          category.toolsList.filter((tool) => {
            const { links }: { links: Partial<Record<'websiteUrl' | 'repoUrl' | 'docsUrl', string>> } = tool;

            return Boolean(links[field]);
          }).length,
        0
      );
    const expectedWebsite = countField('websiteUrl');
    const expectedRepo = countField('repoUrl');
    const expectedDocs = countField('docsUrl');
    const expectedTotal = expectedWebsite + expectedRepo + expectedDocs;

    expect(expectedTotal).toBeGreaterThan(0);
    expect(tests.map(({ name }) => name)).toEqual([
      'contains a nonempty tools catalogue',
      ...categories.map(([name]) => `verifies all tool links in ${name}`)
    ]);
    expect(visitToolsPage).toHaveBeenCalledTimes(categories.length);
    expect(verifyToolLink).toHaveBeenCalledTimes(expectedTotal);
    expect(verifyToolLink.mock.calls.filter((call: unknown[]) => call[3] === 'website')).toHaveLength(expectedWebsite);
    expect(verifyToolLink.mock.calls.filter((call: unknown[]) => call[3] === 'repo')).toHaveLength(expectedRepo);
    expect(verifyToolLink.mock.calls.filter((call: unknown[]) => call[3] === 'docs')).toHaveLength(expectedDocs);
  });

  it.each([{}, { Legacy: { WebsiteLinks: [{ href: 'https://example.com' }] } }, { Empty: { toolsList: [] } }])(
    'fails loudly for a catalogue without link coverage: %j',
    (catalogue) => {
      expect(() => executeCatalogue(catalogue)).toThrow();
    }
  );
});
