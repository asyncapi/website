import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import React, { useRef, useState } from 'react';

import type { Star } from '@/types/pages/community/Stars';
import { getRecognitionLabels, starProfilePath, starsHomePath, starsYearPath, text } from '@/utils/stars';

import IconClipboard from '../../icons/Clipboard';
import IconLinkedIn from '../../icons/LinkedIn';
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
  const nameParts = text(star.name).split(/\s+/).filter(Boolean);
  const firstName = (nameParts[0]?.length === 1 ? nameParts[1] : nameParts[0]) || star.name;
  const cardRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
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

    try {
      await downloadStarCard(cardRef.current, `asyncapi-star-${year}-${star.id}.png`);
    } finally {
      setDownloading(false);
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

      <article
        ref={cardRef}
        className='mx-auto max-w-md overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-dark-card'
      >
        <header className='bg-primary-500 px-6 py-6 text-center text-white'>
          <h1 className='font-heading text-3xl font-bold'>{star.name}</h1>
          {github && <p className='mt-1 text-lg text-white/90'>@{github}</p>}
        </header>
        <div
          className='group/portrait relative flex flex-col items-center overflow-hidden bg-gradient-to-b from-primary-50 to-white px-6 py-8 dark:from-[#24143d] dark:to-dark-card'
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
          <div className='relative h-72 w-72 sm:h-80 sm:w-80'>
            <div className='absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2'>
              <StarAvatar
                name={star.name}
                github={star.github}
                githubId={star.githubId}
                className='h-40 w-40 text-4xl sm:h-44 sm:w-44'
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
        <li>
          <button
            type='button'
            onClick={saveCard}
            disabled={downloading}
            data-testid='StarShareCard-download'
            className='inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm hover:border-primary-300 hover:text-primary-600 disabled:opacity-60 dark:border-gray-700 dark:bg-dark-card dark:text-gray-100 dark:hover:border-primary-400 dark:hover:text-primary-300'
          >
            <ArrowDownTrayIcon className='h-4 w-4' />
            {downloading ? 'Downloading' : 'Download card'}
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
