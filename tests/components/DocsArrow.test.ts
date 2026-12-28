import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import DocsArrow from '../../components/icons/DocsArrow';

describe('DocsArrow', () => {
  test('renders an accessible toggle button when isDropDown is true', () => {
    const html = renderToStaticMarkup(
      React.createElement(DocsArrow, {
        isDropDown: true,
        activeDropDownItem: false,
        onClick: jest.fn(),
        label: 'Concepts'
      })
    );

    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-label="Expand Concepts section"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('undefined');
  });

  test('reflects expanded state and custom className cleanly', () => {
    const html = renderToStaticMarkup(
      React.createElement(DocsArrow, {
        isDropDown: true,
        activeDropDownItem: true,
        onClick: jest.fn(),
        className: 'custom-arrow',
        label: 'Concepts'
      })
    );

    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="Collapse Concepts section"');
    expect(html).toContain('duration-200');
    expect(html).toContain('custom-arrow');
    expect(html).not.toContain('duration-200custom-arrow');
    expect(html).toContain('rotate-90');
  });

  test('uses fallback aria-label when label is omitted and forwards onClick', () => {
    const onClick = jest.fn();
    const element = DocsArrow({
      isDropDown: true,
      activeDropDownItem: false,
      onClick
    });

    expect(element.type).toBe('button');
    expect(element.props['aria-label']).toBe('Expand section');

    element.props.onClick({} as React.MouseEvent<HTMLButtonElement>);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('renders a non-interactive spacer without bogus classes when isDropDown is false', () => {
    const html = renderToStaticMarkup(
      React.createElement(DocsArrow, {
        isDropDown: false,
        activeDropDownItem: false,
        onClick: jest.fn()
      })
    );

    expect(html).not.toContain('<button');
    expect(html).not.toContain('cursor-pointer');
    expect(html).not.toContain('false');
    expect(html).toContain('aria-hidden="true"');
  });
});
