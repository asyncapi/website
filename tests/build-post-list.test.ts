import fs from 'fs-extra';
import { join, resolve } from 'path';

import type { Details, Result } from '@/types/scripts/build-posts-list';

import {
  addItem,
  buildPostList,
  generateExcerpt,
  normalizeTocContent,
  slugifyToC,
  truncateAtWord
} from '../scripts/build-post-list';
import { generateTempDirPath, setupTestDirectories } from './helper/buildPostListSetup';

describe('buildPostList', () => {
  let tempDir: string;
  let writeFilePath: string;
  let postDirectories: Array<[string, string]>;

  beforeEach(async () => {
    tempDir = generateTempDirPath(__dirname);
    writeFilePath = resolve(tempDir, 'posts.json');
    postDirectories = [
      [join(tempDir, 'blog'), '/blog'],
      [join(tempDir, 'docs'), '/docs'],
      [join(tempDir, 'about'), '/about']
    ];

    await setupTestDirectories(tempDir);
  });

  afterEach(async () => {
    await fs.remove(tempDir);
  });

  it('writes the file successfully', async () => {
    await buildPostList(postDirectories, tempDir, writeFilePath);
    const outputExists = await fs.pathExists(writeFilePath);

    expect(outputExists).toBe(true);
  });

  it('writes valid JSON content', async () => {
    await buildPostList(postDirectories, tempDir, writeFilePath);
    const content = await fs.readFile(writeFilePath, 'utf-8');

    expect(() => JSON.parse(content)).not.toThrow();
  });

  it('correctly structures docs entries', async () => {
    await buildPostList(postDirectories, tempDir, writeFilePath);
    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8'));

    expect(output.docs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Docs Home',
          slug: '/docs'
        }),
        expect.objectContaining({
          title: 'Reference',
          slug: '/docs/reference',
          isRootSection: true
        }),
        expect.objectContaining({
          title: 'Specification',
          slug: '/docs/reference/specification',
          isSection: true
        })
      ])
    );
  });

  it('correctly structures blog entries', async () => {
    await buildPostList(postDirectories, tempDir, writeFilePath);
    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8'));

    expect(output.blog).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Release Notes 2.1.0',
          slug: '/blog/release-notes-2.1.0'
        })
      ])
    );

    expect(output.about).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'About Us',
          slug: '/about'
        })
      ])
    );

    expect(output.docsTree).toBeDefined();

    const blogEntry = output.blog.find((item: Details) => item.slug === '/blog/release-notes-2.1.0');

    expect(blogEntry).toBeDefined();
    expect(blogEntry.title).toBe('Release Notes 2.1.0');
  });

  it('handles a directory with only section files', async () => {
    await fs.ensureDir(join(tempDir, 'docs', 'section1'));
    await fs.writeFile(
      join(tempDir, 'docs', 'section1', '_section.mdx'),
      '---\ntitle: Section 1\n---\nThis is section 1.'
    );

    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;

    const sectionEntry = output.docs.find((item: Details) => item.title === 'Section 1');

    expect(sectionEntry).toMatchObject({
      title: 'Section 1',
      slug: expect.stringContaining('/docs/section1'),
      isSection: true
    });
  });

  it('handles multiple release notes correctly', async () => {
    await fs.writeFile(
      join(tempDir, 'blog', 'release-notes-2.1.1.mdx'),
      '---\ntitle: Release Notes 2.1.1\n---\nThis is a release note.'
    );

    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;

    const firstReleaseNote = output.blog.find((item) => item.slug === '/blog/release-notes-2.1.0');
    const secondReleaseNote = output.blog.find((item) => item.slug === '/blog/release-notes-2.1.1');

    expect(firstReleaseNote).toBeDefined();
    expect(firstReleaseNote!.title).toBe('Release Notes 2.1.0');

    expect(secondReleaseNote).toBeDefined();
    expect(secondReleaseNote!.title).toBe('Release Notes 2.1.1');
  });

  it('throws an error when accessing non-existent directory', async () => {
    const invalidDir = [join(tempDir, 'non-existent-dir'), '/invalid'];

    await expect(buildPostList([invalidDir], tempDir, writeFilePath)).rejects.toThrow(
      /Error while building post list:/
    );
  });

  it('does not process specification files without a title', async () => {
    const specDir = join(tempDir, 'docs', 'reference', 'specification');

    await fs.writeFile(join(specDir, 'v2.1.0-no-title.mdx'), '---\n---\nContent of specification without a title.');

    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;
    const noTitleEntry = output.docs.find((item) => item.slug!.includes('/reference/specification/v2.1.0-no-title'));

    expect(noTitleEntry).toBeUndefined();
  });

  it('does not process specification files with "next-spec" in the filename', async () => {
    const specDir = join(tempDir, 'docs', 'reference', 'specification');

    await fs.writeFile(
      join(specDir, 'v2.1.0-next-spec.1.mdx'),
      '---\n---\nContent of pre-release specification v2.1.0-next-spec.1.'
    );

    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;
    const nextSpecEntry = output.docs.find((item) =>
      item.slug!.includes('/reference/specification/v2.1.0-next-spec.1')
    );

    expect(nextSpecEntry).toBeUndefined();
  });

  it('does not process specification files with "explorer" in the filename', async () => {
    const specDir = join(tempDir, 'docs', 'reference', 'specification');

    await fs.writeFile(join(specDir, 'explorer.mdx'), '---\n---\nContent of explorer specification.');

    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;
    const explorerEntry = output.docs.find((item) => item.slug!.includes('/reference/specification/explorer'));

    expect(explorerEntry).toBeUndefined();
  });

  it('throws "Error while building post list" when front matter is invalid', async () => {
    await fs.writeFile(join(tempDir, 'docs', 'invalid.mdx'), '---\ninvalid front matter\n---\nContent');

    await expect(buildPostList(postDirectories, tempDir, writeFilePath)).rejects.toThrow(
      /Error while building post list/
    );
  });

  it('throws an error if no post directories are provided', async () => {
    await expect(buildPostList([], tempDir, writeFilePath)).rejects.toThrow(/Error while building post list/);
  });

  it('throws specific error message when basePath parameter is undefined', async () => {
    // @ts-expect-error - Intentionally passing undefined basePath to test error handling
    await expect(buildPostList(postDirectories, undefined, writeFilePath)).rejects.toThrow(
      'Error while building post list: basePath is required'
    );
  });

  it('throws specific error message when writeFilePath parameter is undefined', async () => {
    // @ts-expect-error - Intentionally passing undefined writeFilePath to test error handling
    await expect(buildPostList(postDirectories, tempDir, undefined)).rejects.toThrow(
      'Error while building post list: writeFilePath is required'
    );
  });

  it('throws an error when details object is invalid', () => {
    const finalResult: Result = { blog: [], docs: [], about: [], docsTree: {} };

    // @ts-expect-error - Intentionally passing null to test invalid details object handling
    expect(() => addItem(null, finalResult)).toThrow('Invalid details object provided to addItem');
    // @ts-expect-error - Intentionally passing empty object to test invalid details object handling
    expect(() => addItem({}, finalResult)).toThrow('Invalid details object provided to addItem');
    // @ts-expect-error - Intentionally passing object with invalid slug type to test validation
    expect(() => addItem({ slug: 123 }, finalResult)).toThrow('Invalid details object provided to addItem');
    // @ts-expect-error - Intentionally passing undefined to test invalid details object handling
    expect(() => addItem(undefined, finalResult)).toThrow('Invalid details object provided to addItem');
  });

  it('does not add item when slug does not match any section', () => {
    // Define finalResult
    const finalResult: Result = { blog: [], docs: [], about: [], docsTree: {} };

    // Get the initial state of finalResult
    const initialBlogs = JSON.parse(JSON.stringify(finalResult.blog));
    const initialDocs = JSON.parse(JSON.stringify(finalResult.docs));
    const initialAbout = JSON.parse(JSON.stringify(finalResult.about));

    // Add an item with a slug that doesn't match any section
    addItem({ slug: '/unknown/path', title: 'Unknown Item' }, finalResult);

    // Verify no changes were made to any section arrays
    expect(finalResult.blog).toEqual(initialBlogs);
    expect(finalResult.docs).toEqual(initialDocs);
    expect(finalResult.about).toEqual(initialAbout);
  });

  it('sets sectionSlug to empty string if not provided', async () => {
    const singleElementDir = [[join(tempDir, 'docs')]]; // No second array element

    await buildPostList(singleElementDir, tempDir, writeFilePath);
    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8'));

    expect(Array.isArray(output.docs)).toBe(true);
  });

  it('uses directory name as fallback title when front matter title is missing', async () => {
    await fs.ensureDir(join(tempDir, 'docs', 'section2'));
    await fs.writeFile(join(tempDir, 'docs', 'section2', '_section.mdx'), '---\n---\n\nNo title in front matter');
    await buildPostList(postDirectories, tempDir, writeFilePath);
    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;
    const entry = output.docs.find((item) => item.slug!.includes('/section2'));

    expect(entry!.title).toBe('Section2');
  });

  it('generates a clean excerpt only when front matter has none', async () => {
    const body = "import Notes from '@/assets/docs/fragments/notes.md';\n\nPage text.\n\n<Notes />\n";

    await fs.writeFile(join(tempDir, 'blog', 'generated.mdx'), `---\ntitle: Generated\n---\n${body}`);
    await fs.writeFile(join(tempDir, 'blog', 'authored.mdx'), `---\ntitle: Authored\nexcerpt: Mine\n---\n${body}`);
    await buildPostList(postDirectories, tempDir, writeFilePath);

    const output = JSON.parse(await fs.readFile(writeFilePath, 'utf-8')) as Result;

    expect(output.blog.find((item) => item.slug === '/blog/generated')!.excerpt).toBe('Page text.');
    expect(output.blog.find((item) => item.slug === '/blog/authored')!.excerpt).toBe('Mine');
  });

  describe('generateExcerpt', () => {
    it.each([
      [
        'import lines and Mermaid diagrams',
        "import BindingsOverview from '@/assets/docs/fragments/bindings-overview.md'\n\nThe diagram:\n\n```mermaid\ngraph TD\n  A[AsyncAPI Document] --> B((Servers))\n```\n\n<BindingsOverview />\n\nAfter.",
        'The diagram:\n\nAfter.'
      ],
      ['side-effect and multi-line imports', 'import "a.css";\nimport {\n  A,\n  B\n} from "b";\n\nText.', 'Text.'],
      ['export statements', "export const meta = {\n  title: 'x'\n};\n\nText.", 'Text.'],
      [
        'admonition markers',
        '> [!NOTE]\n> Create new docs directories only when needed.',
        'Create new docs directories only when needed.'
      ],
      [
        'JSX tags with nested JSX in their props',
        '<Warning\ntitle="HacktoberFest 2020 has finished"\ndescription={\n<span>Check out our <Link href="/blog/x">summary</Link>. There\'s more!</span>\n}\n/>\n\n## What is AsyncAPI',
        'What is AsyncAPI'
      ],
      ['CodeBlock components', '<CodeBlock language="yaml">\n{`asyncapi: 3.0.0`}\n</CodeBlock>\n\nText.', 'Text.']
    ])('removes %s', (_description, input, expected) => {
      expect(generateExcerpt(input)).toBe(expected);
    });

    it('keeps the text inside paired JSX tags', () => {
      expect(generateExcerpt('<Remember>\nKeep this.\n</Remember>')).toBe('Keep this.');
    });

    it('keeps inline code and prose that only looks like MDX', () => {
      const text = 'import your document from the CLI, then use <Text> to render it.';

      expect(generateExcerpt(text.replace('<Text>', '`<Text>`'))).toBe(text);
    });

    it('keeps a CodeBlock component shown as inline code', () => {
      expect(generateExcerpt('Use `<CodeBlock>example</CodeBlock>` to show code.')).toBe(
        'Use <CodeBlock>example</CodeBlock> to show code.'
      );
    });

    it('does not treat inline code with triple backticks as a code fence', () => {
      expect(generateExcerpt('```literal```\n\nKeep this.\n\n```js\nignored()\n```')).toBe('literal\n\nKeep this.');
    });

    it('ends at a word boundary', () => {
      const text = 'word '.repeat(38).trim();

      expect(generateExcerpt(`${text} https://crowdfunding.lfx.linuxfoundation.org/projects/asyncapi`)).toBe(text);
    });
  });

  describe('truncateAtWord', () => {
    it.each([
      ['keeps text that fits', 'one two', 7, 'one two'],
      ['keeps a word that ends exactly at the limit', 'one two three', 7, 'one two'],
      ['drops a word that does not fit', 'one two three', 9, 'one two'],
      ['treats a tab as a word boundary', 'one\ttwo three', 5, 'one'],
      ['cuts a single word longer than the limit', 'abcdefgh', 5, 'abcde']
    ])('%s', (_description, text, maxLength, expected) => {
      expect(truncateAtWord(text, maxLength)).toBe(expected);
    });
  });

  describe('slugifyToC', () => {
    it('handles heading ids like {# myHeadingId}', () => {
      const input = '## My Heading {#custom-id}';

      expect(slugifyToC(input)).toBe('custom-id');
    });

    it('handles heading ids like {<a name="myHeadingId"/>}', () => {
      const input = '## My Heading {<a name="custom-anchor-id"/>}';

      expect(slugifyToC(input)).toBe('custom-anchor-id');
    });

    it('handles empty strings', () => {
      expect(slugifyToC('')).toBe('');
    });

    it('returns empty string for malformed heading IDs', () => {
      expect(slugifyToC('## Heading {#}')).toBe('');
      expect(slugifyToC('## Heading {# }')).toBe('');
      expect(slugifyToC('## Heading {<a name=""/>}')).toBe('');
    });

    it('handles mixed format heading IDs', () => {
      expect(slugifyToC('## Heading {#id} {<a name="name"/>}')).toBe('id');
    });

    it('generates slugs for headings without explicit IDs', () => {
      expect(slugifyToC('Timeline')).toBe('timeline');
    });

    it('generates slugs for headings with markdown links', () => {
      const input = '1) [Enhancing Developer Experience in CLI](https://github.com/asyncapi/cli/issues/1508) ✅';

      expect(slugifyToC(input)).toBe('1-enhancing-developer-experience-in-cli-');
    });

    it.each([
      ['Francisco Méndez Vilas', 'francisco-méndez-vilas'],
      ['Diátaxis framework and content buckets', 'diátaxis-framework-and-content-buckets'],
      ['⚠️ What happens if you break the rules?', '\uFE0F-what-happens-if-you-break-the-rules'],
      ['H₂O', 'ho']
    ])('matches the rendered heading id for "%s"', (heading, expected) => {
      expect(slugifyToC(heading)).toBe(expected);
    });

    it('handles invalid input types gracefully', () => {
      // @ts-expect-error - Intentionally passing null to test graceful handling of invalid input
      expect(slugifyToC(null)).toBe('');
      // @ts-expect-error - Intentionally passing undefined to test graceful handling of invalid input
      expect(slugifyToC(undefined)).toBe('');
      // @ts-expect-error - Intentionally passing number to test graceful handling of invalid input
      expect(slugifyToC(123)).toBe('');
    });

    it('ignores invalid characters in heading IDs', () => {
      expect(slugifyToC('## Heading {#invalid@id}')).toBe('');
      expect(slugifyToC('## Heading {#invalid spaces}')).toBe('');
    });
  });

  describe('normalizeTocContent', () => {
    it.each([
      ['removes trailing heading IDs', 'My Heading {#custom-id}', 'My Heading'],
      ['strips inline markdown links, keeping label text', '[Some Label](https://example.com)', 'Some Label'],
      ['strips inline markdown images, keeping alt text', '![Alt Text](https://example.com/img.png)', 'Alt Text'],
      ['strips HTML tags', 'Hello <em>World</em>', 'Hello World'],
      ['preserves incomplete markdown links', '[Broken Label', '[Broken Label'],
      ['preserves unclosed HTML tags', 'Hello <em', 'Hello <em'],
      ['preserves angle brackets that are not valid HTML tags', 'Foo < Bar > Baz', 'Foo < Bar > Baz'],
      [
        'handles a heading with both a markdown link and a trailing ID',
        '[My Feature](https://example.com) {#my-feature}',
        'My Feature'
      ],
      ['does not strip reference-style links', '[My Label][some-ref]', '[My Label][some-ref]']
    ])('%s', (_description, input, expected) => {
      expect(normalizeTocContent(input)).toBe(expected);
    });
  });
});
