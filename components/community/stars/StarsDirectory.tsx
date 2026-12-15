import Link from 'next/link';
import React, { useMemo, useState } from 'react';

import type { Star, StarsConfig } from '@/types/pages/community/Stars';
import {
  formatStarCount,
  listYears,
  searchStars,
  starCardPath,
  starProfilePath,
  starsForYear,
  starsHomePath,
  starsYearPath,
  text
} from '@/utils/stars';

import starsConfigJson from '../../../config/STARS.json';
import StarAvatar from './StarAvatar';

const starsConfig = starsConfigJson as StarsConfig;
const ALL_DESCRIPTION = 'Celebrate community members recognized for their help throughout the year.';

type StarsDirectoryProps = Readonly<{
  activeYear: number | null;
}>;

type ViewMode = 'grid' | 'list';

type YearLinkProps = Readonly<{
  href: string;
  active: boolean;
  label: string;
}>;

type ViewButtonProps = Readonly<{
  label: string;
  pressed: boolean;
  onClick: () => void;
  testId: string;
}>;

type PersonCardProps = Readonly<{
  star: Star;
  activeYear: number | null;
}>;

/**
 * @description Year tab in the Stars directory.
 */
function YearLink({ href, active, label }: YearLinkProps) {
  const stateClass = active
    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
    : 'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white';

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`shrink-0 border-b-2 pb-1 text-lg font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${stateClass}`}
    >
      {label}
    </Link>
  );
}

/**
 * @description Switches the directory between grid and list.
 */
function ViewButton({ label, pressed, onClick, testId }: ViewButtonProps) {
  const stateClass = pressed
    ? 'bg-primary-500 text-white'
    : 'border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-dark-card';

  return (
    <button
      type='button'
      aria-pressed={pressed}
      onClick={onClick}
      data-testid={testId}
      className={`rounded-lg px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${stateClass}`}
    >
      {label}
    </button>
  );
}

/**
 * @description Class-year pills for one person.
 */
function classPills(star: Star) {
  return star.years.map((year) => (
    <span
      key={year}
      className='inline-flex rounded-full bg-secondary-100 px-3 py-1 text-xs font-medium text-secondary-600 dark:bg-secondary-500/20 dark:text-secondary-200'
    >
      Class of {year}
    </span>
  ));
}

/**
 * @description Year used in card and profile links for the current directory view.
 */
function linkYear(star: Star, activeYear: number | null): number | null {
  if (activeYear !== null && star.years.includes(activeYear)) {
    return activeYear;
  }

  const years = star.years.filter((year) => Number.isInteger(year)).sort((left, right) => right - left);

  return years[0] ?? null;
}

/**
 * @description Grid card for one star.
 */
function GridCard({ star, activeYear }: PersonCardProps) {
  const year = linkYear(star, activeYear);
  const github = text(star.github);
  const location = text(star.location);

  if (year === null) {
    return null;
  }

  return (
    <article
      className='flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 motion-reduce:transform-none hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-dark-card'
      data-testid='Stars-card'
    >
      <Link
        href={starCardPath(year, star.id)}
        aria-label={`View star card for ${star.name}`}
        className='w-fit rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
      >
        <StarAvatar name={star.name} github={star.github} githubId={star.githubId} className='h-16 w-16 text-lg' />
      </Link>
      <h3 className='mt-4 text-lg font-bold text-gray-900 dark:text-white'>
        <Link
          href={starProfilePath(year, star.id)}
          className='hover:text-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
        >
          {star.name}
        </Link>
      </h3>
      {github && <p className='text-sm text-gray-600 dark:text-gray-400'>@{github}</p>}
      {location && <p className='text-sm text-gray-600 dark:text-gray-400'>{location}</p>}
      <div className='mt-3 flex flex-wrap gap-2'>{classPills(star)}</div>
      <Link
        href={starProfilePath(year, star.id)}
        className='mt-4 text-sm font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400'
      >
        View profile
      </Link>
    </article>
  );
}

/**
 * @description List row for one star.
 */
function ListCard({ star, activeYear }: PersonCardProps) {
  const year = linkYear(star, activeYear);
  const github = text(star.github);
  const location = text(star.location);

  if (year === null) {
    return null;
  }

  return (
    <article
      className='flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 motion-reduce:transform-none hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-dark-card sm:flex-row sm:items-center'
      data-testid='Stars-card'
    >
      <Link
        href={starCardPath(year, star.id)}
        aria-label={`View star card for ${star.name}`}
        className='w-fit rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
      >
        <StarAvatar name={star.name} github={star.github} githubId={star.githubId} className='h-12 w-12 text-base' />
      </Link>
      <div className='min-w-0 flex-1'>
        <h3 className='text-lg font-bold text-gray-900 dark:text-white'>
          <Link href={starProfilePath(year, star.id)} className='hover:text-primary-500'>
            {star.name}
          </Link>
        </h3>
        {github && <p className='text-sm text-gray-600 dark:text-gray-400'>@{github}</p>}
        {location && <p className='text-sm text-gray-600 dark:text-gray-400'>{location}</p>}
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        {classPills(star)}
        <Link
          href={starProfilePath(year, star.id)}
          className='text-sm font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400'
        >
          View profile
        </Link>
      </div>
    </article>
  );
}

/**
 * @description Class directory with year tabs, search, and grid or list view.
 */
export default function StarsDirectory({ activeYear }: StarsDirectoryProps) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('grid');
  const years = listYears(starsConfig);
  const yearMeta = activeYear === null ? null : starsConfig.years[String(activeYear)];
  const visibleStars = useMemo(() => {
    return searchStars(starsForYear(starsConfig.stars, activeYear), query);
  }, [activeYear, query]);

  const title = activeYear === null ? 'AsyncAPI Stars' : yearMeta?.title || `Class of ${activeYear}`;
  const description = activeYear === null ? ALL_DESCRIPTION : yearMeta?.description || ALL_DESCRIPTION;

  return (
    <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8' data-testid='StarsDirectory'>
      <p className='mb-4 inline-block rounded-full border border-secondary-300 bg-white px-4 py-2 text-sm font-semibold text-secondary-500 dark:border-secondary-600 dark:bg-dark-card dark:text-secondary-400'>
        Community
      </p>
      <h1 className='font-heading text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl lg:text-7xl'>
        {activeYear === null ? (
          title
        ) : (
          <>
            Class of <span className='countdown-text-gradient'>{activeYear}</span>
          </>
        )}
      </h1>
      <p className='mt-4 max-w-3xl text-lg text-gray-600 dark:text-gray-400'>{description}</p>

      <nav aria-label='Stars years' className='mt-8 flex gap-6 overflow-x-auto pb-2'>
        <YearLink href={starsHomePath()} active={activeYear === null} label='All' />
        {years.map((year) => (
          <YearLink key={year} href={starsYearPath(year)} active={activeYear === year} label={String(year)} />
        ))}
      </nav>

      <div className='mt-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
        <div className='w-full md:max-w-md'>
          <label htmlFor='stars-search' className='mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300'>
            Search people
          </label>
          <input
            id='stars-search'
            type='search'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Find a name…'
            data-testid='Stars-search'
            className='w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-dark-card dark:text-white'
          />
        </div>
        <fieldset className='flex gap-2 border-0 p-0'>
          <legend className='sr-only'>Directory view</legend>
          <ViewButton label='Grid' pressed={view === 'grid'} onClick={() => setView('grid')} testId='Stars-view-grid' />
          <ViewButton label='List' pressed={view === 'list'} onClick={() => setView('list')} testId='Stars-view-list' />
        </fieldset>
      </div>

      <h2 className='mt-10 font-heading text-2xl font-bold text-gray-900 dark:text-white'>
        {formatStarCount(visibleStars.length)}
      </h2>

      {visibleStars.length === 0 ? (
        <p className='mt-6 text-gray-600 dark:text-gray-400' data-testid='Stars-empty'>
          No stars match that search.
        </p>
      ) : (
        <ul
          className={
            view === 'grid'
              ? 'mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'mt-6 space-y-4'
          }
          data-testid='Stars-list'
        >
          {visibleStars.map((star) => (
            <li key={star.id}>
              {view === 'grid' ? (
                <GridCard star={star} activeYear={activeYear} />
              ) : (
                <ListCard star={star} activeYear={activeYear} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
