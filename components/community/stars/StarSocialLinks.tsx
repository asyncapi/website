import React from 'react';

import type { Star } from '@/types/pages/community/Stars';
import { getGithubUrl, getLinkedInUrl, text } from '@/utils/stars';

import IconGithubColor from '../../icons/GithubColor';
import IconLinkedInColor from '../../icons/LinkedInColor';

type StarSocialLinksProps = Readonly<{
  star: Star;
  centered?: boolean;
}>;

/**
 * @description GitHub, LinkedIn, and extra links. Omitted entirely when every value is empty.
 */
export default function StarSocialLinks({ star, centered = false }: StarSocialLinksProps) {
  const github = text(star.github);
  const githubUrl = getGithubUrl(star.github);
  const linkedInUrl = getLinkedInUrl(star.linkedin);
  const links = (star.links ?? []).filter((link) => text(link.label) && text(link.href));

  if (!githubUrl && !linkedInUrl && links.length === 0) {
    return null;
  }

  const pillClass = [
    'inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2',
    'text-sm font-medium text-gray-800 shadow-sm transition-colors',
    'hover:border-primary-300 hover:text-primary-600',
    'dark:border-gray-700 dark:bg-dark-card dark:text-gray-100',
    'dark:hover:border-primary-400 dark:hover:text-primary-300'
  ].join(' ');

  return (
    <ul
      className={`mt-6 flex flex-wrap items-center gap-3 ${centered ? 'justify-center' : 'justify-center md:justify-start'}`}
      data-testid='StarSocialLinks'
    >
      {githubUrl && (
        <li>
          <a
            href={githubUrl}
            target='_blank'
            rel='noreferrer'
            className={pillClass}
            data-testid='StarSocialLinks-github'
          >
            <IconGithubColor className='h-5 w-5' />
            <span>@{github}</span>
          </a>
        </li>
      )}
      {linkedInUrl && (
        <li>
          <a
            href={linkedInUrl}
            target='_blank'
            rel='noreferrer'
            className={pillClass}
            data-testid='StarSocialLinks-linkedin'
          >
            <IconLinkedInColor className='h-5 w-5' />
            <span>LinkedIn</span>
          </a>
        </li>
      )}
      {links.map((link) => (
        <li key={`${link.label}-${link.href}`}>
          <a href={link.href} target='_blank' rel='noreferrer' className={pillClass}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
