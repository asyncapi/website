import parseCodeMetastring from '../../utils/parseCodeMetastring';

describe('parseCodeMetastring', () => {
  test('returns defaults for an empty metastring', () => {
    expect(parseCodeMetastring('')).toEqual({ highlightedLines: [], caption: '', showLineNumbers: undefined });
  });

  test('expands single lines and ranges to highlight', () => {
    expect(parseCodeMetastring('{1,3-5,9}').highlightedLines).toEqual([1, 3, 4, 5, 9]);
  });

  test('reads double- and single-quoted captions', () => {
    expect(parseCodeMetastring('caption="An example"').caption).toBe('An example');
    expect(parseCodeMetastring("caption='An example'").caption).toBe('An example');
  });

  test('reads showLineNumbers', () => {
    expect(parseCodeMetastring('showLineNumbers=false').showLineNumbers).toBe(false);
    expect(parseCodeMetastring('showLineNumbers=true').showLineNumbers).toBe(true);
  });

  test('reads every option together', () => {
    expect(parseCodeMetastring('{2-3} caption="Example" showLineNumbers=false')).toEqual({
      highlightedLines: [2, 3],
      caption: 'Example',
      showLineNumbers: false
    });
  });
});
