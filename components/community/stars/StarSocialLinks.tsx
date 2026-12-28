import React from 'react';

import type { Star } from '@/types/pages/community/Stars';
import { getGithubUrl, getLinkedInUrl, text } from '@/utils/stars';

import IconGithub from '../../icons/Github';
import IconGithubColor from '../../icons/GithubColor';
import IconLinkedIn from '../../icons/LinkedIn';
import IconLinkedInColor from '../../icons/LinkedInColor';

type StarSocialLinksProps = Readonly<{
  star: Star;
  centered?: boolean;
  variant?: 'pills' | 'text';
}>;

/**
 * @description GitHub, LinkedIn, and extra links. Omitted entirely when every value is empty.
 * Text links are for the card page. Pills are for the profile page.
 */
export default function StarSocialLinks({ star, centered = false, variant = 'pills' }: StarSocialLinksProps) {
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
  const textClass = [
    'inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors',
    'hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-300'
  ].join(' ');
  const linkClass = variant === 'text' ? textClass : pillClass;
  const alignment = centered ? 'justify-center' : 'justify-center md:justify-start';
  const listClass =
    variant === 'text'
      ? 'mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2'
      : `mt-6 flex flex-wrap items-center gap-3 ${alignment}`;

  return (
    <ul className={listClass} data-testid='StarSocialLinks'>
      {githubUrl && (
        <li>
          <a
            href={githubUrl}
            target='_blank'
            rel='noreferrer'
            className={linkClass}
            data-testid='StarSocialLinks-github'
            aria-label={variant === 'text' ? `${star.name} on GitHub` : `@${github}`}
          >
            {variant === 'text' ? <IconGithub className='h-4 w-4' /> : <IconGithubColor className='h-5 w-5' />}
            <span>{variant === 'text' ? 'GitHub' : `@${github}`}</span>
          </a>
        </li>
      )}
      {linkedInUrl && (
        <li>
          <a
            href={linkedInUrl}
            target='_blank'
            rel='noreferrer'
            className={linkClass}
            data-testid='StarSocialLinks-linkedin'
            aria-label={`${star.name} on LinkedIn`}
          >
            {variant === 'text' ? <IconLinkedIn className='h-4 w-4' /> : <IconLinkedInColor className='h-5 w-5' />}
            <span>LinkedIn</span>
          </a>
        </li>
      )}
      {links.map((link) => (
        <li key={`${link.label}-${link.href}`}>
          <a href={link.href} target='_blank' rel='noreferrer' className={linkClass}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
