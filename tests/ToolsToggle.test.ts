import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import Toggle from '../components/tools/Toggle';

/**
 * Gets the checkbox element rendered by Toggle for direct prop assertions.
 */
function getRenderedInput(checked: boolean, setChecked: React.Dispatch<React.SetStateAction<boolean>>) {
  const label = Toggle({ checked, setChecked });
  const children = React.Children.toArray(label.props.children);

  return children.find(
    (child): child is React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>> =>
      React.isValidElement(child) && child.type === 'input'
  );
}

describe('Tools Toggle', () => {
  it('renders a checked checkbox when checked is true', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const markup = renderToStaticMarkup(
      React.createElement(Toggle, {
        checked: true,
        setChecked: jest.fn()
      })
    );

    expect(markup).toContain('checked=""');
    expect(consoleError.mock.calls.flat().join(' ')).not.toContain('checked');
    consoleError.mockRestore();
  });

  it('renders an unchecked checkbox when checked is false', () => {
    const markup = renderToStaticMarkup(
      React.createElement(Toggle, {
        checked: false,
        setChecked: jest.fn()
      })
    );

    expect(markup).not.toContain('checked=""');
  });

  it('uses the native changed state and calls setChecked for a controlled checkbox', () => {
    const setChecked = jest.fn();
    const checkedInput = getRenderedInput(true, setChecked);
    const uncheckedInput = getRenderedInput(false, setChecked);

    expect(checkedInput?.props.checked).toBe(true);
    expect(uncheckedInput?.props.checked).toBe(false);

    checkedInput?.props.onChange?.({
      target: { checked: false }
    } as unknown as React.ChangeEvent<HTMLInputElement>);
    uncheckedInput?.props.onChange?.({
      target: { checked: true }
    } as unknown as React.ChangeEvent<HTMLInputElement>);

    expect(setChecked).toHaveBeenNthCalledWith(1, false);
    expect(setChecked).toHaveBeenNthCalledWith(2, true);
  });
});
