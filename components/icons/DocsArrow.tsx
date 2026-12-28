import React from 'react';
import { twMerge } from 'tailwind-merge';

interface DocsArrowProps {
  isDropDown?: boolean;
  activeDropDownItem?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  label?: string;
}

/**
 * @description Expand/collapse toggle button (or alignment spacer) for docs navigation items.
 * @param {boolean} [props.isDropDown=false] - Whether the item has expandable child items.
 * @param {boolean} [props.activeDropDownItem=false] - Whether the section is currently expanded.
 * @param {React.MouseEventHandler<HTMLButtonElement>} [props.onClick] - Click handler for toggling expansion.
 * @param {string} [props.className] - Additional CSS classes for the arrow icon.
 * @param {string} [props.label] - Section label used to build an accessible toggle name.
 */
export default function DocsArrow({
  isDropDown = false,
  activeDropDownItem = false,
  onClick,
  className,
  label
}: DocsArrowProps) {
  if (!isDropDown) {
    return <div className='my-auto w-6 p-2' aria-hidden='true' />;
  }

  const actionLabel = activeDropDownItem ? 'Collapse' : 'Expand';
  const ariaLabel = label ? `${actionLabel} ${label} section` : `${actionLabel} section`;

  return (
    <button
      type='button'
      onClick={onClick}
      aria-expanded={activeDropDownItem}
      aria-label={ariaLabel}
      className='my-auto w-6 shrink-0 cursor-pointer rounded-md p-2 hover:bg-gray-100 dark:hover:bg-dark-card'
    >
      <img
        alt=''
        aria-hidden='true'
        src='/img/illustrations/icons/arrow.svg'
        className={twMerge(
          'm-auto w-fit transition-transform duration-200',
          activeDropDownItem && 'rotate-90',
          className
        )}
      />
    </button>
  );
}
