import Link from 'next/link';
import React from 'react';

import type { Star } from '@/types/pages/community/Stars';
import {
  getGithubUrl,
  getLinkedInUrl,
  getRecognitionLabels,
  getStarIntro,
  getStarThankYou,
  starCardPath,
  starsHomePath,
  starsYearPath,
  text
} from '@/utils/stars';

import IconGithubColor from '../../icons/GithubColor';
import IconLinkedInColor from '../../icons/LinkedInColor';
import CommunityChampionBadge from './CommunityChampionBadge';
import RecognitionBadges, { MAX_PORTRAIT_BADGES } from './RecognitionBadges';
import StarAvatar from './StarAvatar';
import StarBreadcrumb from './StarBreadcrumb';

type StarProfileProps = Readonly<{
  star: Star;
  year: number;
  summary?: string;
}>;

/**
 * @description Profile for one star. Empty role, location, bio, and links are left out.
 */
export default function StarProfile({ star, year, summary }: StarProfileProps) {
  const labels = getRecognitionLabels(star);
  const portraitLabels = labels.slice(0, MAX_PORTRAIT_BADGES);
  const extraLabels = labels.slice(MAX_PORTRAIT_BADGES);
  const role = text(star.role);
  const location = text(star.location);
  const bio = text(star.bio);
  const github = text(star.github);
  const githubUrl = getGithubUrl(star.github);
  const linkedInUrl = getLinkedInUrl(star.linkedin);
  const extraLinks = (star.links ?? []).filter((link) => text(link.label) && text(link.href));
  const thankYou = getStarThankYou(star, year);
  const intro = getStarIntro(star, summary);
  const linkCount = Number(Boolean(githubUrl)) + Number(Boolean(linkedInUrl)) + extraLinks.length;
  const pillClass = [
    'inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-2',
    'text-center text-xs font-medium leading-tight text-gray-800 shadow-sm transition-colors sm:gap-2 sm:px-3 sm:text-sm',
    'hover:border-primary-300 hover:text-primary-600',
    'dark:border-gray-700 dark:bg-dark-card dark:text-gray-100',
    'dark:hover:border-primary-400 dark:hover:text-primary-300',
    linkCount > 1 ? 'h-full w-full' : 'w-fit'
  ].join(' ');
  let linkRowClass = 'mt-3 flex flex-wrap items-center justify-start gap-2';

  if (linkCount === 2) {
    linkRowClass = 'mt-3 grid grid-cols-2 gap-2';
  } else if (linkCount === 3) {
    linkRowClass = 'mt-3 grid grid-cols-3 gap-2';
  } else if (linkCount > 3) {
    linkRowClass = 'mt-3 grid grid-cols-2 gap-2';
  }

  return (
    <div className='mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-6' data-testid='StarProfile'>
      <StarBreadcrumb
        items={[
          { label: 'Stars', href: starsHomePath() },
          { label: `Class of ${year}`, href: starsYearPath(year) },
          { label: star.name }
        ]}
      />

      <article className='mt-4 overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-dark-card'>
        <header className='relative z-30 flex min-h-[6.5rem] items-center bg-primary-500 px-4 py-3 text-white sm:min-h-[7.75rem] sm:px-8 sm:py-4'>
          <div className='min-w-0 pr-32 sm:pr-40'>
            <p className='text-sm font-semibold text-white/80 min-[380px]:text-base sm:text-lg'>AsyncAPI Stars</p>
            <p className='mt-0.5 whitespace-nowrap font-heading text-[0.9375rem] font-bold leading-tight min-[380px]:text-2xl sm:text-3xl'>
              Class of {year}
            </p>
          </div>
          <div className='absolute right-2 top-2 sm:right-5 sm:top-3'>
            <CommunityChampionBadge size='profile' />
          </div>
        </header>

        <div className='grid items-start gap-8 bg-gradient-to-b from-primary-50 to-white px-4 pb-4 pt-8 sm:px-8 md:grid-cols-[18rem_minmax(0,1fr)] dark:from-[#24143d] dark:to-dark-card'>
          <div className='mx-auto flex w-full max-w-72 flex-col items-center'>
            <div className='relative w-full' style={{ aspectRatio: '1 / 1' }}>
              <div
                className='pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-300/50 blur-3xl dark:bg-primary-500/35'
                aria-hidden='true'
              />
              <svg
                className='pointer-events-none absolute inset-0 h-full w-full animate-star-drift text-primary-300 opacity-70 motion-reduce:animate-none dark:text-primary-400/80'
                aria-hidden='true'
                viewBox='0 0 200 200'
              >
                <g fill='currentColor'>
                  <circle cx='24' cy='36' r='1.6' />
                  <circle cx='46' cy='78' r='1.1' />
                  <circle cx='18' cy='120' r='1.4' />
                  <circle cx='40' cy='164' r='1.1' />
                  <circle cx='168' cy='32' r='1.4' />
                  <circle cx='182' cy='84' r='1.6' />
                  <circle cx='160' cy='132' r='1.1' />
                  <circle cx='176' cy='168' r='1.4' />
                </g>
              </svg>
              <div className='absolute left-1/2 top-1/2 z-10 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2'>
                <StarAvatar
                  name={star.name}
                  github={star.github}
                  githubId={star.githubId}
                  className='h-full w-full text-3xl'
                />
              </div>
              <RecognitionBadges labels={portraitLabels} />
            </div>
            {extraLabels.length > 0 && (
              <ul className='mt-4 flex max-w-xs flex-wrap justify-center gap-2'>
                {extraLabels.map((label) => (
                  <li
                    key={label}
                    className='rounded-full bg-primary-100 px-3 py-1 text-sm font-medium text-primary-700 dark:bg-primary-500/20 dark:text-primary-200'
                  >
                    {label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className='text-left'>
            <h1 className='font-heading text-3xl font-bold leading-tight break-words text-gray-900 dark:text-white sm:text-4xl'>
              {star.name}
            </h1>
            {github && <p className='mt-2 break-all text-lg text-gray-600 dark:text-gray-300'>@{github}</p>}
            <Link
              href={starsYearPath(year)}
              className='mt-3 inline-flex rounded-full bg-secondary-100 px-3 py-1 text-sm font-medium text-secondary-600 hover:bg-secondary-200 dark:bg-secondary-500/20 dark:text-secondary-200'
            >
              Class of {year}
            </Link>
            {role && <p className='mt-2 text-lg font-medium text-primary-600 dark:text-primary-400'>{role}</p>}
            {location && <p className='mt-1 text-gray-600 dark:text-gray-400'>{location}</p>}
            <p className='mt-3 text-lg leading-relaxed text-gray-800 dark:text-gray-100'>{thankYou}</p>
            {intro && <p className='mt-2 leading-relaxed text-gray-600 dark:text-gray-300'>{intro}</p>}
            {bio && <p className='mt-4 leading-relaxed text-gray-700 dark:text-gray-300'>{bio}</p>}
            {linkCount > 0 && (
              <ul className={linkRowClass}>
                {githubUrl && (
                  <li className='flex'>
                    <a href={githubUrl} target='_blank' rel='noreferrer' className={pillClass}>
                      <IconGithubColor className='h-5 w-5 shrink-0' />
                      <span>GitHub</span>
                    </a>
                  </li>
                )}
                {linkedInUrl && (
                  <li className='flex'>
                    <a href={linkedInUrl} target='_blank' rel='noreferrer' className={pillClass}>
                      <IconLinkedInColor className='h-5 w-5 shrink-0' />
                      <span>LinkedIn</span>
                    </a>
                  </li>
                )}
                {extraLinks.map((link) => (
                  <li key={`${link.label}-${link.href}`} className='flex'>
                    <a href={link.href} target='_blank' rel='noreferrer' className={pillClass}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className='flex flex-col gap-4 border-t border-gray-200 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-gray-700'>
          <div className='text-center sm:text-left'>
            <h2 className='font-heading text-lg font-bold text-gray-900 dark:text-white'>Star card</h2>
            <p className='mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300'>
              The shareable portrait, with the photo and recognition, ready to download or post.
            </p>
          </div>
          <Link
            href={starCardPath(year, star.id)}
            className='inline-flex w-fit shrink-0 items-center self-center rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 sm:self-auto'
          >
            View star card
          </Link>
        </div>
      </article>
    </div>
  );
}
