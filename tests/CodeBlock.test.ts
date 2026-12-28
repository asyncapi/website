import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import CodeBlock from '../components/editor/CodeBlock';

interface TabButtonProps {
  type?: 'button' | 'submit' | 'reset';
  role?: string;
  'aria-selected'?: boolean;
  tabIndex?: number;
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * Traverses a React element tree recursively to find all elements with a specific role prop.
 */
function findElementsByRole(element: unknown, role: string): React.ReactElement[] {
  const matches: React.ReactElement[] = [];

  /**
   * Recursively inspects a node.
   */
  function traverse(node: unknown) {
    if (!React.isValidElement(node)) {
      return;
    }

    const props = node.props as { role?: string; children?: React.ReactNode } | undefined;

    if (props?.role === role) {
      matches.push(node);
    }

    if (props?.children) {
      React.Children.forEach(props.children, traverse);
    }
  }

  traverse(element);

  return matches;
}

describe('CodeBlock component', () => {
  const multiCodeBlocks = [
    { language: 'npm', code: 'npm install -g @asyncapi/cli' },
    { language: 'brew', code: 'brew install asyncapi' },
    { language: 'linux', code: 'curl -OL https://github.com/asyncapi/cli/releases/download/linux.deb' }
  ];

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Accessibility & Tab Structure', () => {
    it('renders a semantic tablist container and presentation list items for multi-block code', () => {
      const markup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: multiCodeBlocks
        })
      );

      expect(markup).toContain('<ul role="tablist" aria-label="Code block tabs"');
      expect(markup).toContain('role="presentation"');
    });

    it('renders each tab selector as a focusable button with role="tab" and accurate initial aria-selected state', () => {
      const markup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: multiCodeBlocks
        })
      );

      expect(markup).toContain('<button type="button" role="tab" aria-selected="true"');
      expect(markup).toContain('<button type="button" role="tab" aria-selected="false"');

      expect(markup).toMatch(/<button[^>]*>npm<\/button>/);
      expect(markup).toMatch(/<button[^>]*>brew<\/button>/);
      expect(markup).toMatch(/<button[^>]*>linux<\/button>/);
    });

    it('does NOT set tabIndex="-1" on inactive tabs, preserving direct Tab focusability', () => {
      const markup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: multiCodeBlocks
        })
      );

      expect(markup).not.toContain('tabindex="-1"');
      expect(markup).not.toContain('tabIndex="-1"');
    });

    it('applies accessible focus-visible ring styles and active border styles to tab buttons', () => {
      const markup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: multiCodeBlocks
        })
      );

      expect(markup).toContain('focus-visible:ring-2');
      expect(markup).toContain('focus-visible:ring-teal-400');
      expect(markup).toContain('border-b-2');
      expect(markup).toContain('text-teal-300');
      expect(markup).toContain('rounded-t-sm');
    });
  });

  describe('Tab Activation & State Transitions', () => {
    it('updates activeBlock and flips aria-selected state when clicking a different tab', () => {
      let activeIndex = 0;
      const setActiveBlock = jest.fn((next: number | ((prev: number) => number)) => {
        activeIndex = typeof next === 'function' ? next(activeIndex) : next;
      });

      jest.spyOn(React, 'useState').mockImplementation(((
        initial?: unknown
      ): [number, typeof setActiveBlock] | [unknown, jest.Mock] => {
        if (typeof initial === 'number') {
          return [activeIndex, setActiveBlock];
        }

        return [initial, jest.fn()];
      }) as typeof React.useState);

      jest.spyOn(React, 'useRef').mockImplementation((initial: unknown) => ({
        current: initial
      }));

      jest.spyOn(React, 'useEffect').mockImplementation(() => {});

      // Render initial tree at tab 0
      const initialTree = CodeBlock({ codeBlocks: multiCodeBlocks }) as React.ReactElement;
      const initialTabButtons = findElementsByRole(initialTree, 'tab');

      expect(initialTabButtons).toHaveLength(3);
      expect((initialTabButtons[0].props as TabButtonProps)['aria-selected']).toBe(true);
      expect((initialTabButtons[1].props as TabButtonProps)['aria-selected']).toBe(false);
      expect((initialTabButtons[2].props as TabButtonProps)['aria-selected']).toBe(false);

      // Click the second tab (brew)
      (initialTabButtons[1].props as TabButtonProps).onClick?.();
      expect(setActiveBlock).toHaveBeenCalledWith(1);

      // Re-render tree reflecting updated activeIndex = 1
      const updatedTree = CodeBlock({ codeBlocks: multiCodeBlocks }) as React.ReactElement;
      const updatedTabButtons = findElementsByRole(updatedTree, 'tab');

      expect((updatedTabButtons[0].props as TabButtonProps)['aria-selected']).toBe(false);
      expect((updatedTabButtons[1].props as TabButtonProps)['aria-selected']).toBe(true);
      expect((updatedTabButtons[2].props as TabButtonProps)['aria-selected']).toBe(false);

      // Verify static markup with tab 1 active also reflects flipped aria-selected
      const updatedMarkup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: multiCodeBlocks
        })
      );

      expect(updatedMarkup).toMatch(/aria-selected="false"[^>]*>npm<\/button>/);
      expect(updatedMarkup).toMatch(/aria-selected="true"[^>]*>brew<\/button>/);
    });

    it('handles keyboard navigation with ArrowRight and ArrowLeft', () => {
      let activeIndex = 0;
      const setActiveBlock = jest.fn((next: number | ((prev: number) => number)) => {
        activeIndex = typeof next === 'function' ? next(activeIndex) : next;
      });

      const buttonRefs: { [index: number]: { focus: jest.Mock } } = {
        0: { focus: jest.fn() },
        1: { focus: jest.fn() },
        2: { focus: jest.fn() }
      };

      jest.spyOn(React, 'useState').mockImplementation(((
        initial?: unknown
      ): [number, typeof setActiveBlock] | [unknown, jest.Mock] => {
        if (typeof initial === 'number') {
          return [activeIndex, setActiveBlock];
        }

        return [initial, jest.fn()];
      }) as typeof React.useState);

      jest.spyOn(React, 'useRef').mockImplementation(() => ({
        current: [buttonRefs[0], buttonRefs[1], buttonRefs[2]]
      }));

      jest.spyOn(React, 'useEffect').mockImplementation(() => {});

      const tree = CodeBlock({ codeBlocks: multiCodeBlocks }) as React.ReactElement;
      const tabs = findElementsByRole(tree, 'tab');

      // Test ArrowRight from tab 0 -> tab 1
      const preventDefault1 = jest.fn();

      (tabs[0].props as TabButtonProps).onKeyDown?.({
        key: 'ArrowRight',
        preventDefault: preventDefault1
      } as unknown as React.KeyboardEvent<HTMLButtonElement>);

      expect(preventDefault1).toHaveBeenCalled();
      expect(setActiveBlock).toHaveBeenCalledWith(1);
      expect(buttonRefs[1].focus).toHaveBeenCalled();

      // Test ArrowLeft wrapping from tab 0 -> tab 2 (last tab)
      const preventDefault2 = jest.fn();

      (tabs[0].props as TabButtonProps).onKeyDown?.({
        key: 'ArrowLeft',
        preventDefault: preventDefault2
      } as unknown as React.KeyboardEvent<HTMLButtonElement>);

      expect(preventDefault2).toHaveBeenCalled();
      expect(setActiveBlock).toHaveBeenCalledWith(2);
      expect(buttonRefs[2].focus).toHaveBeenCalled();
    });
  });

  describe('Single-Block Rendering', () => {
    it('does not render any tab selectors or tablist when given a single string child', () => {
      const markup = renderToStaticMarkup(React.createElement(CodeBlock, null, 'asyncapi new file'));

      expect(markup).not.toContain('role="tablist"');
      expect(markup).not.toContain('role="tab"');
      expect(markup).toContain('asyncapi');
      expect(markup).toContain('file');
    });

    it('does not render tab selectors when codeBlocks array has only 1 block', () => {
      const markup = renderToStaticMarkup(
        React.createElement(CodeBlock, {
          codeBlocks: [{ language: 'npm', code: 'asyncapi new file' }]
        })
      );

      expect(markup).not.toContain('role="tablist"');
      expect(markup).not.toContain('role="tab"');
      expect(markup).toContain('asyncapi');
      expect(markup).toContain('file');
    });
  });
});
