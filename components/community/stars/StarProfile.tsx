import Link from 'next/link';
import React from 'react';

import type { Star } from '@/types/pages/community/Stars';
import { getRecognitionLabels, starCardPath, starsHomePath, starsYearPath, text } from '@/utils/stars';

import StarAvatar from './StarAvatar';
import StarBreadcrumb from './StarBreadcrumb';
import StarSocialLinks from './StarSocialLinks';

type StarProfileProps = Readonly<{
  star: Star;
  year: number;
}>;

/**
 * @description Profile for one star. Empty role, location, bio, and links are left out.
 */
export default function StarProfile({ star, year }: StarProfileProps) {
  const labels = getRecognitionLabels(star);
  const role = text(star.role);
  const location = text(star.location);
  const bio = text(star.bio);

  return (
    <div className='mx-auto max-w-3xl px-4 py-12 sm:px-6' data-testid='StarProfile'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <StarBreadcrumb
          items={[
            { label: 'Stars', href: starsHomePath() },
            { label: `Class of ${year}`, href: starsYearPath(year) },
            { label: star.name }
          ]}
        />
        <Link
          href={starCardPath(year, star.id)}
          className='inline-flex w-fit items-center rounded-full border border-primary-500 px-4 py-2 text-sm font-semibold text-primary-600 hover:bg-primary-500 hover:text-white dark:text-primary-300 dark:hover:text-white'
        >
          View star card
        </Link>
      </div>

      <div className='mt-8 flex flex-col items-center gap-6 md:flex-row md:items-start'>
        <StarAvatar name={star.name} github={star.github} githubId={star.githubId} className='h-24 w-24 text-2xl' />
        <div className='text-center md:text-left'>
          <h1 className='font-heading text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl'>{star.name}</h1>
          {role && <p className='mt-2 text-lg font-medium text-primary-600 dark:text-primary-400'>{role}</p>}
          {location && <p className='mt-1 text-gray-600 dark:text-gray-400'>{location}</p>}
          <ul className='mt-4 flex flex-wrap justify-center gap-2 md:justify-start'>
            {star.years.map((classYear) => (
              <li key={classYear}>
                <Link
                  href={starsYearPath(classYear)}
                  className='inline-flex rounded-full bg-secondary-100 px-3 py-1 text-sm font-medium text-secondary-600 hover:bg-secondary-200 dark:bg-secondary-500/20 dark:text-secondary-200'
                >
                  Class of {classYear}
                </Link>
              </li>
            ))}
          </ul>
          {labels.length > 0 && (
            <ul className='mt-4 flex flex-wrap justify-center gap-2 md:justify-start'>
              {labels.map((label) => (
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
      </div>
      {bio && <p className='mt-8 text-lg leading-relaxed text-gray-700 dark:text-gray-300'>{bio}</p>}
      <StarSocialLinks star={star} />
    </div>
  );
}
