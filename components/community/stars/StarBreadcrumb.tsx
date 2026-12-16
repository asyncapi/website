import Link from 'next/link';
import React from 'react';

import IconArrowRight from '../../icons/ArrowRight';

type Crumb = {
  label: string;
  href?: string;
};

type StarBreadcrumbProps = Readonly<{
  items: Crumb[];
}>;

/**
 * @description Location trail for a star page. The last item is the current page.
 */
export default function StarBreadcrumb({ items }: StarBreadcrumbProps) {
  return (
    <nav aria-label='Breadcrumb' data-testid='StarBreadcrumb'>
      <ol className='flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-gray-500 dark:text-gray-400'>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li key={item.label} className='flex items-center gap-x-1'>
              {index > 0 && (
                <span aria-hidden='true'>
                  <IconArrowRight className='size-4 shrink-0 text-gray-400 dark:text-gray-500' />
                </span>
              )}
              {isCurrent || !item.href ? (
                <span className='font-medium text-gray-800 dark:text-white' aria-current='page'>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className='hover:text-primary-600 hover:underline dark:hover:text-primary-300'>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
