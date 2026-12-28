import { ArrowDownTrayIcon, ShareIcon } from '@heroicons/react/24/outline';
import React, { useRef, useState } from 'react';

import type { Star } from '@/types/pages/community/Stars';
import {
  getRecognitionLabels,
  getStarThankYou,
  starProfilePath,
  starsHomePath,
  starsYearPath,
  text
} from '@/utils/stars';

import IconClipboard from '../../icons/Clipboard';
import CommunityChampionBadge from './CommunityChampionBadge';
import { downloadStarCard } from './downloadStarCard';
import RecognitionBadges, { MAX_PORTRAIT_BADGES } from './RecognitionBadges';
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
  const portraitLabels = labels.slice(0, MAX_PORTRAIT_BADGES);
  const extraLabels = labels.slice(MAX_PORTRAIT_BADGES);
  const github = text(star.github);
  const thankYou = getStarThankYou(star, year);
  const cardRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [glow, setGlow] = useState({ x: 0, y: 0 });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const moveGlow = (event: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    setGlow({ x: x * 90, y: y * 70 });
  };

  const resetGlow = () => {
    setGlow({ x: 0, y: 0 });
  };

  const saveCard = async () => {
    if (!cardRef.current || downloading) {
      return;
    }

    setDownloading(true);
    setDownloadError(false);

    try {
      await downloadStarCard(cardRef.current, `asyncapi-star-${year}-${star.id}.png`);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  const shareOnLinkedIn = () => {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;

    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const actionClassName = [
    'flex w-full min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border border-gray-200 bg-white px-2 py-3',
    'text-center text-xs font-semibold leading-tight text-gray-800 shadow-sm',
    'hover:border-primary-300 hover:text-primary-600',
    'disabled:cursor-not-allowed disabled:opacity-60',
    'sm:flex-row sm:gap-1.5 sm:py-2.5 sm:text-sm',
    'dark:border-gray-700 dark:bg-dark-card dark:text-gray-100',
    'dark:hover:border-primary-400 dark:hover:text-primary-300'
  ].join(' ');

  return (
    <div className='mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-6' data-testid='StarShareCard'>
      <div className='mb-4'>
        <StarBreadcrumb
          items={[
            { label: 'Stars', href: starsHomePath() },
            { label: `Class of ${year}`, href: starsYearPath(year) },
            { label: star.name, href: starProfilePath(year, star.id) },
            { label: 'Star card' }
          ]}
        />
      </div>

      <article
        ref={cardRef}
        className='mx-auto max-w-md overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-dark-card'
      >
        <header className='relative z-30 min-h-[4.5rem] bg-primary-500 px-4 py-3 text-left text-white sm:min-h-[5.5rem] sm:px-6 sm:py-4'>
          <div className='min-w-0 pr-24 sm:pr-36'>
            <h1 className='font-heading text-lg font-bold leading-tight sm:text-3xl'>{star.name}</h1>
            {github && <p className='mt-1 truncate text-sm text-white/90 sm:text-lg'>@{github}</p>}
          </div>
          <div className='absolute right-2 -bottom-8 sm:right-4 sm:-bottom-10'>
            <CommunityChampionBadge size='card' />
          </div>
        </header>
        <div
          className='group/portrait relative flex flex-col items-center overflow-hidden bg-gradient-to-b from-primary-50 to-white px-3 pb-8 pt-10 sm:px-6 sm:pt-12 dark:from-[#24143d] dark:to-dark-card'
          onMouseMove={moveGlow}
          onMouseLeave={resetGlow}
        >
          <div
            data-star-glow
            className='pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 rounded-full bg-primary-300/50 blur-3xl transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-primary-500/35'
            style={{ transform: `translate(calc(-50% + ${glow.x}px), calc(-50% + ${glow.y}px))` }}
            aria-hidden='true'
          />
          <svg
            className='pointer-events-none absolute inset-0 h-full w-full animate-star-drift text-primary-300 opacity-70 transition-opacity duration-500 group-hover/portrait:opacity-100 motion-reduce:animate-none motion-reduce:transition-none dark:text-primary-400/80'
            aria-hidden='true'
            viewBox='0 0 400 360'
          >
            <g fill='currentColor'>
              <circle cx='48' cy='54' r='2.5' />
              <circle cx='92' cy='120' r='1.5' />
              <circle cx='36' cy='210' r='2' />
              <circle cx='70' cy='300' r='1.5' />
              <circle cx='340' cy='48' r='2' />
              <circle cx='368' cy='130' r='2.5' />
              <circle cx='320' cy='240' r='1.5' />
              <circle cx='352' cy='310' r='2' />
              <circle cx='180' cy='36' r='1.5' />
              <circle cx='230' cy='328' r='1.5' />
            </g>
            <g
              className='opacity-0 transition-opacity duration-500 group-hover/portrait:opacity-100 motion-reduce:transition-none'
              fill='currentColor'
            >
              <circle cx='140' cy='70' r='1.5' />
              <circle cx='260' cy='88' r='2' />
              <circle cx='110' cy='280' r='1.5' />
              <circle cx='290' cy='270' r='2' />
            </g>
          </svg>
          <div className='relative w-full min-w-0 max-w-72 sm:max-w-80' style={{ aspectRatio: '1 / 1' }}>
            <div className='absolute left-1/2 top-1/2 z-10 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2'>
              <StarAvatar
                name={star.name}
                github={star.github}
                githubId={star.githubId}
                className='h-full w-full text-3xl sm:text-4xl'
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
        <footer className='bg-primary-500 px-6 py-4 text-center text-white'>
          <p className='font-heading text-2xl font-bold'>AsyncAPI Stars {year}</p>
        </footer>
      </article>

      <div className='mx-auto mt-6 max-w-md'>
        <ul className='grid grid-cols-3 gap-2'>
          <li className='min-w-0'>
            <button type='button' onClick={copyLink} className={actionClassName} data-testid='StarShareCard-copy'>
              <IconClipboard className='h-4 w-4 shrink-0' />
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </li>
          <li className='min-w-0'>
            <button
              type='button'
              onClick={shareOnLinkedIn}
              className={actionClassName}
              aria-label='Share this card on LinkedIn'
            >
              <ShareIcon className='h-4 w-4 shrink-0' />
              Share
            </button>
          </li>
          <li className='min-w-0'>
            <button
              type='button'
              onClick={saveCard}
              disabled={downloading}
              data-testid='StarShareCard-download'
              className={actionClassName}
              aria-label={downloading ? 'Saving card' : 'Download card'}
            >
              <ArrowDownTrayIcon className='h-4 w-4 shrink-0' />
              {downloading ? 'Saving' : 'Download'}
            </button>
          </li>
        </ul>
        <StarSocialLinks star={star} variant='text' />
        {downloadError && (
          <div role='alert' data-testid='StarShareCard-download-error' className='mt-3 text-center text-sm'>
            <p className='text-red-700 dark:text-red-300'>The card could not be saved.</p>
            <button
              type='button'
              onClick={saveCard}
              data-testid='StarShareCard-download-retry'
              className='mt-1 font-semibold text-red-800 underline underline-offset-2 hover:text-red-900 dark:text-red-200 dark:hover:text-red-100'
            >
              Try again
            </button>
          </div>
        )}
      </div>
      <p className='mt-6 text-center text-gray-700 dark:text-gray-300'>{thankYou}</p>
    </div>
  );
}
