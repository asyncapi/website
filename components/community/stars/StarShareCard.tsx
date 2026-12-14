import React, { useState } from 'react';

import type { Star } from '@/types/pages/community/Stars';
import { getRecognitionLabels, starProfilePath, starsHomePath, starsYearPath, text } from '@/utils/stars';

import IconClipboard from '../../icons/Clipboard';
import IconLinkedIn from '../../icons/LinkedIn';
import RecognitionCircles from './RecognitionCircles';
import StarAvatar from './StarAvatar';
import StarBreadcrumb from './StarBreadcrumb';
import StarSocialLinks from './StarSocialLinks';

type StarShareCardProps = Readonly<{
  star: Star;
  year: number;
}>;

/**
 * @description Shareable star card. Circles appear only when recognition labels exist.
 */
export default function StarShareCard({ star, year }: StarShareCardProps) {
  const labels = getRecognitionLabels(star);
  const github = text(star.github);
  const nameParts = text(star.name).split(/\s+/).filter(Boolean);
  const firstName = (nameParts[0]?.length === 1 ? nameParts[1] : nameParts[0]) || star.name;
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const shareOnLinkedIn = () => {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;

    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className='mx-auto max-w-3xl px-4 py-12 sm:px-6' data-testid='StarShareCard'>
      <div className='mb-8'>
        <StarBreadcrumb
          items={[
            { label: 'Stars', href: starsHomePath() },
            { label: `Class of ${year}`, href: starsYearPath(year) },
            { label: star.name, href: starProfilePath(year, star.id) },
            { label: 'Star card' }
          ]}
        />
      </div>

      <article className='mx-auto max-w-md overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-dark-card'>
        <header className='bg-primary-500 px-6 py-6 text-center text-white'>
          <h1 className='font-heading text-3xl font-bold'>{star.name}</h1>
          {github && <p className='mt-1 text-lg text-white/90'>@{github}</p>}
        </header>
        <div className='bg-gradient-to-b from-primary-50 via-white to-primary-100 px-3 py-4 dark:from-[#24143d] dark:via-dark-card dark:to-[#1a1033]'>
          {labels.length > 0 ? (
            <div className='relative'>
              <RecognitionCircles labels={labels} layout='constellation' />
              <div className='pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'>
                <StarAvatar
                  name={star.name}
                  github={star.github}
                  githubId={star.githubId}
                  className='h-28 w-28 text-2xl sm:h-32 sm:w-32'
                />
              </div>
            </div>
          ) : (
            <div className='flex justify-center py-10'>
              <StarAvatar
                name={star.name}
                github={star.github}
                githubId={star.githubId}
                className='h-40 w-40 text-4xl'
              />
            </div>
          )}
        </div>
      </article>

      <ul className='mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-3'>
        <li>
          <button
            type='button'
            onClick={shareOnLinkedIn}
            className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm hover:border-primary-300 hover:text-primary-600 dark:border-gray-700 dark:bg-dark-card dark:text-gray-100 dark:hover:border-primary-400 dark:hover:text-primary-300'
          >
            <IconLinkedIn className='h-4 w-4' />
            Share on LinkedIn
          </button>
        </li>
        <li>
          <button
            type='button'
            onClick={copyLink}
            className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm hover:border-primary-300 hover:text-primary-600 dark:border-gray-700 dark:bg-dark-card dark:text-gray-100 dark:hover:border-primary-400 dark:hover:text-primary-300'
            data-testid='StarShareCard-copy'
          >
            <IconClipboard className='h-4 w-4' />
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </li>
      </ul>
      <div className='mx-auto max-w-md'>
        <StarSocialLinks star={star} centered />
      </div>
      <p className='mt-6 text-center text-gray-700 dark:text-gray-300'>
        Thank you {firstName} for being an AsyncAPI Star {year}!
      </p>
    </div>
  );
}
