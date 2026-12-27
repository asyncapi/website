/* eslint-disable no-await-in-loop */
/* eslint-disable max-depth */
import type { PathLike } from 'fs';
import { readdir, readFile, stat, writeFile } from 'fs/promises';
import { pathExists } from 'fs-extra';
import frontMatter from 'gray-matter';
import { markdownToTxt } from 'markdown-to-txt';
import toc from 'markdown-toc';
import { basename, join, normalize, parse, posix, relative, sep } from 'path';
import readingTime from 'reading-time';

import type { Details, Result } from '@/types/scripts/build-posts-list';

import { addDocButtons, buildNavTree } from './build-docs';

let specWeight = 100;
const finalResult: Result = {
  docs: [],
  blog: [],
  about: [],
  docsTree: {}
};
const releaseNotes: (string | undefined)[] = [];
// Matches heading IDs in two formats:
// 1. {#my-heading-id}
// 2. <a name="my-heading-id">
const HEADING_ID_REGEX = /[\s]*(?:\{#([a-zA-Z0-9\-_]+)\}|<a[\s]+name="([a-zA-Z0-9\-_]+)")/;

const EXCERPT_MAX_LENGTH = 200;
const CODE_FENCE_REGEX = /^(?:`{3,}|~{3,})/;
const CODE_BLOCK_COMPONENT_REGEX = /<CodeBlock\b[\s\S]*?<\/CodeBlock>/g;
const MDX_IMPORT_REGEX = /^import\s(?:[\w$*{},\s]+\sfrom\s+)?(['"])[^'"\n]+\1;?\s*$/gm;
const MDX_EXPORT_REGEX = /^export\s+(?:default|const|let|var|function|async|class|\{|\*)[^\n]*(?:\n[^\n]*\S[^\n]*)*/gm;
const ADMONITION_MARKER_REGEX = /^([ \t]*>[ \t]*)\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gim;
const INLINE_CODE_OR_JSX_TAG_START_REGEX = /`[^`\n]+`|<\/?[A-Z]/g;

/**
 * Removes an explicit markdown heading id from the end of a heading.
 *
 * @param content - The heading content to normalize.
 * @returns Heading content without an explicit id suffix.
 */
function removeTrailingHeadingId(content: string) {
  const trimmedEnd = content.trimEnd();
  const idStart = trimmedEnd.lastIndexOf(' {#');

  if (idStart === -1 || !trimmedEnd.endsWith('}')) {
    return content;
  }

  return trimmedEnd.slice(0, idStart);
}

/**
 * Finds a simple markdown link or image at the provided position.
 *
 * @param content - The heading content to inspect.
 * @param index - The position to inspect.
 * @returns The link label and the next index after the link, or null when no link is found.
 */
function getMarkdownLinkAt(content: string, index: number) {
  let labelStart = -1;

  if (content[index] === '!' && content[index + 1] === '[') {
    labelStart = index + 1;
  } else if (content[index] === '[') {
    labelStart = index;
  }

  if (labelStart === -1) {
    return null;
  }

  const labelEnd = content.indexOf(']', labelStart + 1);
  const urlStart = labelEnd === -1 ? -1 : labelEnd + 1;
  const urlEnd = urlStart === -1 || content[urlStart] !== '(' ? -1 : content.indexOf(')', urlStart + 1);

  if (labelEnd === -1 || urlEnd === -1) {
    return null;
  }

  return {
    label: content.slice(labelStart + 1, labelEnd),
    nextIndex: urlEnd + 1
  };
}

/**
 * Replaces simple markdown links and images with their label text.
 *
 * @param content - The heading content to normalize.
 * @returns Heading content with markdown link URLs removed.
 */
function stripMarkdownLinks(content: string) {
  let result = '';
  let index = 0;

  while (index < content.length) {
    const markdownLink = getMarkdownLinkAt(content, index);

    if (markdownLink) {
      result += markdownLink.label;
      index = markdownLink.nextIndex;
    } else {
      result += content[index];
      index += 1;
    }
  }

  return result;
}

/**
 * Removes inline HTML tags from a heading.
 *
 * @param content - The heading content to normalize.
 * @returns Heading content without inline HTML tags.
 */
function stripHtmlTags(content: string) {
  let result = '';
  let index = 0;

  while (index < content.length) {
    if (content[index] === '<') {
      const tagEnd = content.indexOf('>', index + 1);
      const hasTagEnd = tagEnd > -1;
      const tagContent = hasTagEnd ? content.slice(index + 1, tagEnd) : '';

      if (hasTagEnd && /^[a-zA-Z/!]/.test(tagContent)) {
        index = tagEnd + 1;
      } else {
        result += content[index];
        index += 1;
      }
    } else {
      result += content[index];
      index += 1;
    }
  }

  return result;
}

/**
 * Removes syntax that is not part of the rendered heading text.
 *
 * @param content - The heading content to normalize.
 * @returns The rendered text for a heading.
 */
export function normalizeTocContent(content: string) {
  return stripHtmlTags(stripMarkdownLinks(removeTrailingHeadingId(content)));
}

/**
 * Shortens text to a maximum length without cutting a word or URL in half.
 *
 * @param text - The text to shorten.
 * @param maxLength - The maximum length of the result.
 * @returns The text, cut at the last word boundary that fits. A single word longer than the limit is cut at the limit.
 */
export function truncateAtWord(text: string, maxLength: number) {
  if (text.length <= maxLength) {
    return text;
  }

  const candidate = text.slice(0, maxLength + 1);
  const boundary = Math.max(candidate.lastIndexOf(' '), candidate.lastIndexOf('\n'));

  return text.slice(0, boundary > 0 ? boundary : maxLength).trimEnd();
}

/**
 * Removes fenced code blocks from markdown content.
 *
 * @param content - The markdown content to clean.
 * @returns The content without fenced code blocks.
 */
function stripFencedCode(content: string) {
  let openFence = '';

  return content
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      const fence = CODE_FENCE_REGEX.exec(trimmed)?.[0] ?? '';

      if (openFence) {
        if (fence.startsWith(openFence) && fence === trimmed) {
          openFence = '';
        }

        return false;
      }

      if (!fence || (fence.startsWith('`') && trimmed.includes('`', fence.length))) {
        return true;
      }

      openFence = fence;

      return false;
    })
    .join('\n');
}

/**
 * Finds the end of a JSX tag, skipping any `>` inside quoted or braced props.
 *
 * @param content - The content to inspect.
 * @param start - The position of the opening `<`.
 * @returns The index after the closing `>`, or -1 when the tag is never closed.
 */
function getJsxTagEnd(content: string, start: number) {
  let quote = '';
  let braceDepth = 0;

  for (let index = start + 1; index < content.length; index += 1) {
    const char = content[index];

    if (quote) {
      if (char === quote) {
        quote = '';
      }
    } else if (char === '{') {
      braceDepth += 1;
    } else if (char === '}') {
      braceDepth -= 1;
    } else if (braceDepth === 0) {
      if (char === '>') {
        return index + 1;
      }

      if (char === '<') {
        return -1;
      }

      if (char === '"' || char === "'") {
        quote = char;
      }
    }
  }

  return -1;
}

/**
 * Removes JSX component tags, keeping the text between them and any inline code.
 *
 * @param content - The MDX content to clean.
 * @returns The content without JSX component tags.
 */
function stripJsxTags(content: string) {
  let result = '';
  let lastIndex = 0;

  for (const match of content.matchAll(INLINE_CODE_OR_JSX_TAG_START_REGEX)) {
    const isTag = match[0].startsWith('<') && match.index >= lastIndex;
    const tagEnd = isTag ? getJsxTagEnd(content, match.index) : -1;

    if (tagEnd !== -1) {
      result += content.slice(lastIndex, match.index);
      lastIndex = tagEnd;
    }
  }

  return result + content.slice(lastIndex);
}

/**
 * Builds a plain text excerpt from the body of a page that has no excerpt in its front matter.
 *
 * @param content - The MDX content without front matter.
 * @returns The beginning of the page text, without code blocks, MDX statements, JSX tags or admonition markers.
 */
export function generateExcerpt(content: string) {
  const prose = stripFencedCode(content)
    .replace(CODE_BLOCK_COMPONENT_REGEX, '')
    .replace(MDX_IMPORT_REGEX, '')
    .replace(MDX_EXPORT_REGEX, '')
    .replace(ADMONITION_MARKER_REGEX, '$1');

  return truncateAtWord(markdownToTxt(stripJsxTags(prose)), EXCERPT_MAX_LENGTH);
}

/**
 * Generates the same fallback slug format used by rendered markdown headings.
 *
 * @param content - The heading content to slugify.
 * @returns URL-safe heading slug.
 */
function slugifyHeading(content: string) {
  return normalizeTocContent(content)
    .toLowerCase()
    .trim()
    .replaceAll(/\s/g, '-')
    .replaceAll(/[^\w-]+/g, '');
}

/**
 * Extracts a slug from a markdown heading string for table of contents usage.
 *
 * This function searches for a valid heading ID in the form `{#someId}` within the input string
 * and returns the trimmed ID as the slug. If the input is not a string, is empty, or does not
 * contain a valid heading ID, an empty string is returned.
 *
 * @param str - The input markdown string that may contain a heading ID.
 * @returns The extracted slug used for table of contents, or an empty string if no valid ID is found.
 */
export function slugifyToC(str: string) {
  if (typeof str !== 'string') return '';
  if (!str.trim()) return '';
  let slug = '';
  // Match heading IDs like {# myHeadingId}
  const idMatch = str.match(HEADING_ID_REGEX);
  const [, headingId, anchorId] = idMatch || [];

  slug = (headingId || anchorId || '').trim();

  if (slug || str.includes('{#') || str.includes('<a name=')) return slug;

  return slugifyHeading(str);
}

/**
 * Capitalizes the first letter of each word in the provided string.
 *
 * This function splits the text on whitespace and hyphen characters, capitalizes the first letter of each segment, and then joins them with a space.
 *
 * @param text - The string to transform.
 * @returns The transformed string with each word's initial letter capitalized.
 */
function capitalize(text: string) {
  return text
    .split(/[\s-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Adds an item to the final result based on its details.
 *
 * @param {Details} details - The details of the item to add.
 * @throws {Error} - Throws an error if the details object is invalid.
 */
export const addItem = (details: Details, resultObj: Result) => {
  if (!details || typeof details.slug !== 'string') {
    throw new Error('Invalid details object provided to addItem');
  }
  const sectionMap: {
    [key: string]: 'docs' | 'blog' | 'about';
  } = {
    '/docs': 'docs',
    '/blog': 'blog',
    '/about': 'about'
  };
  const section = Object.keys(sectionMap).find((key) => details.slug!.startsWith(key));

  if (section) {
    resultObj[sectionMap[section]].push(details);
  }
};

/**
 * Extracts version information from a slug and associates it with a weight.
 *
 * This function parses the provided slug to obtain its basename and extracts the first segment (delimited by a hyphen) as the version identifier.
 * If the identifier begins with a "v", that prefix is removed prior to capitalization.
 * The resulting version title, along with the original weight, is returned in an object.
 *
 * @param slug - A string representing the slug from which the version is derived.
 * @param weight - A numerical value representing the version's weight.
 * @returns An object containing:
 *   - title: The formatted version title.
 *   - weight: The provided weight.
 */
function getVersionDetails(slug: string, weight: number) {
  const fileBaseName = basename(slug);
  const versionName = fileBaseName.split('-')[0];

  return {
    title: versionName.startsWith('v') ? capitalize(versionName.slice(1)) : capitalize(versionName),
    weight
  };
}

/**
 * Updates a details object by appending version indicators to its title and marking it as a pre-release when applicable.
 *
 * Specifically, if the file base name contains "next-spec" or "next-major-spec", the function sets the pre-release flag
 * and appends " (Pre-release)" to the title. Additionally, if the file base name includes "explorer", it appends " - Explorer"
 * to the title.
 *
 * @param details - The documentation item's details object.
 * @param fileBaseName - The base name of the file, used to determine version markers.
 * @returns The updated details object with modified title and version flags.
 */
function handleSpecificationVersion(details: Details, fileBaseName: string) {
  const detailsObj = details;

  if (fileBaseName.includes('next-spec') || fileBaseName.includes('next-major-spec')) {
    detailsObj.isPrerelease = true;
    detailsObj.title += ' (Pre-release)';
  }
  if (fileBaseName.includes('explorer')) {
    detailsObj.title += ' - Explorer';
  }

  return detailsObj;
}

/**
 * Determines whether the provided path refers to a directory.
 *
 * @param dir - The file system path to check.
 * @returns A promise that resolves to true if the path is a directory, or false otherwise.
 */
async function isDirectory(dir: PathLike) {
  return (await stat(dir)).isDirectory();
}

/**
 * Recursively traverses an array of directory tuples to process markdown files and subdirectories,
 * extracting metadata and building a hierarchical result structure.
 *
 * For each directory tuple, where the first element is the directory path and the second an optional
 * section slug, the function reads contained files. Subdirectories with a '_section.mdx' file have their
 * metadata extracted to form section details, while markdown files (ending in .mdx but not with '_section.mdx')
 * are parsed for front matter, table of contents, reading time, and excerpt information. Special processing
 * applies for specification and release note files.
 *
 * @param directories - An array of directory tuples, each containing a directory path and an optional section slug.
 * @param resultObj - The object to accumulate processed documentation, blog posts, and section details.
 * @param basePath - The base path for resolving relative file paths in the project.
 * @param sectionTitle - The title of the current section, used to annotate content files.
 * @param sectionId - The identifier for the current section in a nested hierarchy.
 * @param rootSectionId - The identifier for the root section in the hierarchy.
 * @param sectionWeight - A numeric weight for ordering the section; defaults to 0.
 *
 * @throws {Error} When a file system operation or directory traversal fails.
 */
async function walkDirectories(
  directories: string[][],
  resultObj: Result,
  basePath: string,
  sectionTitle?: string,
  sectionId?: string | undefined,
  rootSectionId?: string | undefined,
  sectionWeight = 0
) {
  try {
    for (const dir of directories) {
      const directory = posix.normalize(dir[0]);
      const sectionSlug = dir[1] || '';
      const files = await readdir(directory);

      for (const file of files) {
        let details: Details;
        const fileName = normalize(join(directory, file));
        const fileNameWithSection = normalize(join(fileName, '_section.mdx'));
        const slug = `/${normalize(relative(basePath, fileName)).replace(/\\/g, '/')}`;
        const slugElements = slug.split('/');

        if (await isDirectory(fileName)) {
          if (await pathExists(fileNameWithSection)) {
            // Passing a second argument to frontMatter disables cache. See https://github.com/asyncapi/website/issues/1057
            details = frontMatter(await readFile(fileNameWithSection, 'utf-8'), {}).data as Details;
            details.title = details.title || capitalize(basename(fileName));
          } else {
            details = {
              title: capitalize(basename(fileName))
            };
          }
          details.isSection = true;
          if (slugElements.length > 3) {
            details.parent = slugElements[slugElements.length - 2];
            details.sectionId = slugElements[slugElements.length - 1];
          }
          if (!details.parent) {
            details.isRootSection = true;
            details.rootSectionId = slugElements[slugElements.length - 1];
          }
          details.sectionWeight = sectionWeight;
          details.slug = slug;
          addItem(details, finalResult);
          const rootId = details.parent || details.rootSectionId;

          await walkDirectories(
            [[fileName, slug]],
            resultObj,
            basePath,
            details.title,
            details.sectionId,
            rootId,
            details.sectionWeight
          );
        } else if (file.endsWith('.mdx') && !fileName.endsWith(`${sep}_section.mdx`)) {
          const fileContent = await readFile(fileName, 'utf-8');
          // Passing a second argument to frontMatter disables cache. See https://github.com/asyncapi/website/issues/1057
          const { data, content } = frontMatter(fileContent, {});

          details = data as Details;
          details.toc = toc(content, { slugify: slugifyToC }).json.map((item) => ({
            ...item,
            content: normalizeTocContent(item.content)
          }));
          details.readingTime = Math.ceil(readingTime(content).minutes);
          details.excerpt = details.excerpt || generateExcerpt(content);
          details.sectionSlug = sectionSlug || slug.replace(/\.mdx$/, '');
          details.sectionWeight = sectionWeight;
          details.sectionTitle = sectionTitle;
          details.sectionId = sectionId;
          details.rootSectionId = rootSectionId;
          details.id = fileName.replace(/\\/g, '/');
          details.isIndex = fileName.endsWith(join('index.mdx'));
          details.slug = details.isIndex ? sectionSlug : slug.replace(/\.mdx$/, '');
          if (details.slug.includes('/reference/specification/') && !details.title) {
            const fileBaseName = basename(details.slug);
            const versionDetails = getVersionDetails(details.slug, specWeight--);

            details.title = versionDetails.title;
            details.weight = versionDetails.weight;

            if (releaseNotes.includes(details.title)) {
              details.releaseNoteLink = `/blog/release-notes-${details.title}`;
            }

            details = handleSpecificationVersion(details, fileBaseName);
          }

          // To create a list of available ReleaseNotes list, which will be used to add details.releaseNoteLink attribute.
          if (file.startsWith('release-notes') && dir[1] === '/blog') {
            const { name } = parse(file);
            const version = name.split('-').pop();

            releaseNotes.push(version);
          }

          addItem(details, finalResult);
        }
      }
    }
  } catch (error) {
    throw new Error(`Error while walking directories: ${(error as Error).message}`);
  }
}
// Builds a list of posts from the specified directories and writes it to a file
/**
 * Asynchronously builds a structured post list from nested directories and writes the resulting JSON to a file.
 *
 * The function validates that the base directory, write file path, and post directories are provided. It then
 * normalizes the base path, recursively processes the provided directories to extract Markdown metadata, constructs
 * a navigation tree from documentation posts, augments these posts with additional controls, and finally writes the
 * complete result as a formatted JSON string to the specified file.
 *
 * @param postDirectories - A nested array of directories to search for posts.
 * @param basePath - The base directory path used to resolve file locations.
 * @param writeFilePath - The file path where the final JSON output will be written.
 * @returns A promise that resolves when the post list has been successfully built and written.
 *
 * @throws {Error} When required inputs are missing or an error occurs during directory traversal or file writing.
 */
export async function buildPostList(
  postDirectories: string[][],
  basePath: string,
  writeFilePath: string
): Promise<void> {
  try {
    if (!basePath) {
      throw new Error('Error while building post list: basePath is required');
    }
    if (!writeFilePath) {
      throw new Error('Error while building post list: writeFilePath is required');
    }
    if (postDirectories.length === 0) {
      throw new Error('Error while building post list: postDirectories array is empty');
    }
    const normalizedBasePath = normalize(basePath);

    await walkDirectories(postDirectories, finalResult, normalizedBasePath);
    const treePosts = buildNavTree(finalResult.docs.filter((p) => p.slug!.startsWith('/docs/')));

    finalResult.docsTree = treePosts;
    finalResult.docs = addDocButtons(finalResult.docs, treePosts);
    await writeFile(writeFilePath, JSON.stringify(finalResult, null, '  '));
  } catch (error) {
    throw new Error(`Error while building post list: ${(error as Error).message}`, { cause: error });
  }
}
