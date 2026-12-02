export interface CodeMetadata {
  highlightedLines: number[];
  caption: string;
  showLineNumbers?: boolean;
}

/**
 * @description Parses the metastring of a fenced code block, which is everything after the
 * language on the opening fence, such as `{1,3-5} caption="Example" showLineNumbers=false`.
 *
 * @param {string} metastring - The metastring of the fenced code block.
 * @returns {CodeMetadata} The lines to highlight, the caption, and whether to show line numbers (if set).
 */
export default function parseCodeMetastring(metastring: string): CodeMetadata {
  const highlightedLines: number[] = [];
  const ranges = metastring.match(/\{([\d\s,-]+)\}/)?.[1] ?? '';

  ranges.split(',').forEach((range) => {
    const [start, end = start] = range.split('-').map((part) => Number.parseInt(part, 10));

    if (Number.isNaN(start) || Number.isNaN(end)) {
      return;
    }
    for (let line = start; line <= end; line++) {
      highlightedLines.push(line);
    }
  });

  const captionMatch = metastring.match(/caption=(?:"([^"]*)"|'([^']*)')/);
  const caption = captionMatch?.[1] ?? captionMatch?.[2] ?? '';
  const showLineNumbersMatch = metastring.match(/showLineNumbers=(true|false)/);
  const showLineNumbers = showLineNumbersMatch ? showLineNumbersMatch[1] === 'true' : undefined;

  return { highlightedLines, caption, showLineNumbers };
}
