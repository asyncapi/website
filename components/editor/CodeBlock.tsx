import { CheckIcon } from '@heroicons/react/24/outline';
import dynamic from 'next/dynamic';
import React from 'react';
import type { SyntaxHighlighterProps } from 'react-syntax-highlighter';

import Caption from '../Caption';
import IconClipboard from '../icons/Clipboard';

/**
 * @description Loading skeleton placeholder rendered while the syntax highlighter bundle loads dynamically.
 * @returns {React.JSX.Element} The rendered skeleton element.
 */
function CodeSkeleton(): React.JSX.Element {
  return (
    <div className='animate-pulse space-y-2 py-3 pl-3' aria-label='Loading code snippet...'>
      <div className='h-3.5 w-3/4 rounded bg-gray-700/60' />
      <div className='h-3.5 w-1/2 rounded bg-gray-700/60' />
      <div className='h-3.5 w-5/6 rounded bg-gray-700/60' />
    </div>
  );
}

const Highlight = dynamic<SyntaxHighlighterProps>(
  () =>
    import('react-syntax-highlighter').then((mod) =>
      mod.default && (mod.default as any).default ? (mod.default as any).default : mod.default
    ),
  {
    ssr: false,
    loading: () => <CodeSkeleton />
  }
);

interface CodeBlockProps {
  children?: string;
  codeBlocks?: { code: string; title?: string; language?: string }[];
  className?: string;
  highlightClassName?: string;
  highlightedLines?: number[];
  language?: string;
  hasWindow?: boolean;
  showCopy?: boolean;
  showCaption?: boolean;
  caption?: string;
  showLineNumbers?: boolean;
  startingLineNumber?: number;
  textSizeClassName?: string;
  title?: string;
}

interface Theme {
  [key: string]: {
    display?: string;
    background?: string;
    color?: string;
    fontWeight?: string | number;
    backgroundColor?: string;
    fontStyle?: string;
    textDecoration?: string;
  };
}

const theme: Theme = {
  hljs: {
    display: 'inline-block',
    background: '#252f3f',
    color: '#c0e2a3'
  },
  'hljs-subst': {
    color: '#d6deeb'
  },
  'hljs-selector-tag': {
    color: '#ff6363'
  },
  'hljs-selector-id': {
    color: '#fad430',
    fontWeight: 'bold'
  },
  'hljs-selector-class': {
    color: '#7edcda'
  },
  'hljs-selector-attr': {
    color: '#7edcda'
  },
  'hljs-selector-pseudo': {
    color: '#74e287'
  },
  'hljs-addition': {
    backgroundColor: 'rgba(163, 190, 140, 0.5)'
  },
  'hljs-deletion': {
    backgroundColor: 'rgba(191, 97, 106, 0.5)'
  },
  'hljs-built_in': {
    color: '#7edcda'
  },
  'hljs-type': {
    color: '#7edcda'
  },
  'hljs-class': {
    color: '#7edcda'
  },
  'hljs-function': {
    color: '#74e287'
  },
  'hljs-function > .hljs-title': {
    color: '#74e287'
  },
  'hljs-keyword': {
    color: '#64a0dc'
  },
  'hljs-literal': {
    color: '#64a0dc'
  },
  'hljs-symbol': {
    color: '#64a0dc'
  },
  'hljs-number': {
    color: '#d8da68'
  },
  'hljs-regexp': {
    color: '#EBCB8B'
  },
  'hljs-string': {
    color: '#c0e2a3',
    fontWeight: '500'
  },
  'hljs-title': {
    color: '#7edcda'
  },
  'hljs-params': {
    color: '#d6deeb'
  },
  'hljs-bullet': {
    color: '#64a0dc'
  },
  'hljs-code': {
    color: '#7edcda'
  },
  'hljs-emphasis': {
    fontStyle: 'italic'
  },
  'hljs-formula': {
    color: '#7edcda'
  },
  'hljs-strong': {
    fontWeight: 'bold'
  },
  'hljs-link:hover': {
    textDecoration: 'underline'
  },
  'hljs-quote': {
    color: '#797f8c'
  },
  'hljs-comment': {
    color: '#797f8c'
  },
  'hljs-doctag': {
    color: '#7edcda'
  },
  'hljs-$ref': {
    color: 'yellow'
  },
  'hljs-meta': {
    color: '#5E81AC'
  },
  'hljs-meta-keyword': {
    color: '#5E81AC'
  },
  'hljs-meta-string': {
    color: '#c0e2a3'
  },
  'hljs-attr': {
    color: '#7edcda'
  },
  'hljs-attribute': {
    color: '#d6deeb'
  },
  'hljs-builtin-name': {
    color: '#64a0dc'
  },
  'hljs-name': {
    color: '#64a0dc'
  },
  'hljs-section': {
    color: '#74e287'
  },
  'hljs-tag': {
    color: '#64a0dc'
  },
  'hljs-variable': {
    color: '#d6deeb'
  },
  'hljs-template-variable': {
    color: '#d6deeb'
  },
  'hljs-template-tag': {
    color: '#5E81AC'
  },
  'yaml .hljs-meta': {
    color: '#D08770'
  }
};

/**
 * @description This component displays code snippets with syntax highlighting.
 *
 * @param {CodeBlockProps} props - The component props.
 * @param {string} props.children - The code snippet to be displayed.
 * @param {Array<{ code: string; title?: string; language?: string }>} props.codeBlocks - An array of code blocks
 *  with optional titles and languages.
 * @param {string} props.className - Additional CSS class for styling the CodeBlock component.
 * @param {string} props.highlightClassName - Additional CSS class for styling the code highlighting area.
 * @param {number[]} props.highlightedLines - An array of line numbers to be highlighted.
 * @param {string} props.language - The programming language for syntax highlighting (default is 'yaml').
 * @param {boolean} props.hasWindow - Indicates whether window controls should be displayed.
 * @param {boolean} props.showCopy - Indicates whether the copy-to-clipboard button should be displayed.
 * @param {boolean} props.showCaption - Indicates whether the caption should be displayed.
 * @param {string} props.caption - The caption text to be displayed.
 * @param {boolean} props.showLineNumbers - Indicates whether line numbers should be displayed.
 * @param {number} props.startingLineNumber - The starting line number for line numbering.
 * @param {string} props.textSizeClassName - Additional CSS class for controlling the text size.
 * @param {string} props.title - The title of the code block (default is the specified language).
 */
export default function CodeBlock({
  children = '',
  codeBlocks,
  className = '',
  highlightClassName = '',
  highlightedLines,
  language = 'yaml',
  hasWindow = false,
  showCopy = true,
  showCaption = true,
  caption = '',
  showLineNumbers = true,
  startingLineNumber = 1,
  textSizeClassName = 'text-xs'
}: CodeBlockProps): React.ReactNode {
  const [activeBlock, setActiveBlock] = React.useState<number>(0);
  const [showIsCopied, setShowIsCopied] = React.useState<boolean>(false);
  const [isMounted, setIsMounted] = React.useState<boolean>(false);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // eslint-disable-next-line no-param-reassign
  codeBlocks = codeBlocks && codeBlocks.length ? codeBlocks : [{ code: children.replace(/\n$/, '') }];

  const tabItemsCommonClassNames =
    'inline-block border-teal-300 py-1 px-2 cursor-pointer hover:text-teal-300 font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-1 focus-visible:ring-offset-code-editor-dark rounded-t-sm';
  const tabItemsClassNames = `${tabItemsCommonClassNames} text-gray-300`;
  const tabItemsActiveClassNames = `${tabItemsCommonClassNames} text-teal-300 border-b-2`;

  /**
   * @description Handles keyboard navigation across code block tabs using Arrow keys.
   */
  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    if (!codeBlocks || codeBlocks.length <= 1) {
      return;
    }

    let targetIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      targetIndex = (currentIndex + 1) % codeBlocks.length;
    } else if (event.key === 'ArrowLeft') {
      targetIndex = (currentIndex - 1 + codeBlocks.length) % codeBlocks.length;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      setActiveBlock(targetIndex);
      tabRefs.current[targetIndex]?.focus();
    }
  }

  /**
   * @description This function handles the copy button click event by copying the active code block to the clipboard.
   */
  function onClickCopy() {
    // check if navigator with clipboard exists (fallback for older browsers)
    if (navigator && navigator.clipboard && codeBlocks && codeBlocks[activeBlock]) {
      navigator.clipboard.writeText(codeBlocks[activeBlock].code).then(() => {
        setShowIsCopied(true);
        setTimeout(() => {
          setShowIsCopied(false);
        }, 2000);
      });
    }
  }

  /**
   * @description This function renders the syntax-highlighted code blocks.
   */
  function renderHighlight() {
    const activeCode = codeBlocks && codeBlocks[activeBlock] ? codeBlocks[activeBlock].code : '';
    const activeLanguage =
      codeBlocks && codeBlocks[activeBlock] && codeBlocks[activeBlock].language
        ? codeBlocks[activeBlock].language
        : language;

    return (
      <div className='h-full max-h-screen'>
        {codeBlocks && codeBlocks.length > 1 && (
          <div className='pb-3 pl-1 pt-0 text-xs'>
            <nav>
              <ul role='tablist' aria-label='Code block tabs'>
                {codeBlocks?.map((block, index) => (
                  <li key={index} role='presentation' className='inline-block mx-px'>
                    <button
                      ref={(element) => {
                        tabRefs.current[index] = element;
                      }}
                      type='button'
                      role='tab'
                      aria-selected={activeBlock === index}
                      onClick={() => setActiveBlock(index)}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className={activeBlock === index ? tabItemsActiveClassNames : tabItemsClassNames}
                    >
                      {block.title || block.language}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}

        <div className={`relative overflow-y-auto pr-8 ${highlightClassName}`}>
          {isMounted ? (
            <Highlight
              className={`pb-2 pt-px text-sm font-medium font-ligatures-contextual
                ${showLineNumbers ? 'ml-0' : 'ml-3'} ${textSizeClassName}`}
              language={activeLanguage}
              style={theme}
              showLineNumbers={showLineNumbers}
              startingLineNumber={startingLineNumber}
              lineNumberContainerStyle={{
                paddingLeft: '0.5em',
                background: '#252f3f'
              }}
              lineNumberStyle={(lineNumber: number) => {
                const isHighlighted = highlightedLines?.includes(lineNumber);

                const styles: React.CSSProperties = {
                  display: 'inline-block',
                  marginLeft: '16px',
                  paddingRight: '16px',
                  backgroundColor: isHighlighted ? '#3e4d64' : '#252f3f',
                  color: isHighlighted ? '#A3ACAD' : '#8B9394'
                };

                return styles;
              }}
              wrapLines={true}
              lineProps={(lineNumber: number) => {
                const isHighlighted = highlightedLines?.includes(lineNumber);

                const style: React.CSSProperties = {
                  paddingRight: '2rem'
                };

                if (isHighlighted) {
                  style.display = 'block';
                  style.width = '100%';
                  style.backgroundColor = '#3e4d64';
                }

                return {
                  style
                };
              }}
              codeTagProps={{
                className: 'mr-8'
              }}
            >
              {codeBlocks ? [activeCode] : ''}
            </Highlight>
          ) : (
            <pre
              className={`pb-2 pt-px text-sm font-medium font-ligatures-contextual
                text-[#c0e2a3] bg-[#252f3f] overflow-x-auto ${showLineNumbers ? 'ml-0' : 'ml-3'} ${textSizeClassName}`}
            >
              <code>{activeCode}</code>
            </pre>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`relative z-10 my-8 max-w-full overflow-auto rounded bg-code-editor-dark pt-2 ${className}`}>
        {hasWindow && (
          <div className='pb-2 pl-4'>
            <span className='mr-2 inline-block size-2.5 rounded-full bg-mac-window-close'></span>
            <span className='mr-2 inline-block size-2.5 rounded-full bg-mac-window-minimize'></span>
            <span className='mr-2 inline-block size-2.5 rounded-full bg-mac-window-maximize'></span>
          </div>
        )}
        {showCopy && (
          <div className='z-10'>
            <button
              onClick={onClickCopy}
              className='absolute right-2 top-1 z-50 cursor-pointer bg-code-editor-dark text-xs
                text-gray-500 hover:text-gray-300 focus:outline-none'
              title='Copy to clipboard'
              data-test='copy-button'
            >
              <output className='sr-only' aria-live='polite' aria-atomic='true'>
                {showIsCopied ? 'Copy to clipboard' : ''}
              </output>
              <span className='relative inline-block mt-1 size-4' aria-hidden='true'>
                {showIsCopied ? <CheckIcon className='h-full w-full' /> : <IconClipboard className='h-full w-full' />}
              </span>
            </button>
          </div>
        )}
        {renderHighlight()}
      </div>
      {showCaption && caption && <Caption>{caption}</Caption>}
    </>
  );
}
