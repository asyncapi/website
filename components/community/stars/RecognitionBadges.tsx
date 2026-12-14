import React from 'react';

export const MAX_PORTRAIT_BADGES = 6;

/**
 * Positions are the center of each badge, as a percentage of the portrait stage.
 * They sit on the photo edge so one, two, or three badges stay part of the portrait.
 */
const POSITIONS: Record<number, Array<{ top: string; left: string }>> = {
  1: [{ top: '78%', left: '50%' }],
  2: [
    { top: '72%', left: '18%' },
    { top: '72%', left: '82%' }
  ],
  3: [
    { top: '16%', left: '74%' },
    { top: '76%', left: '16%' },
    { top: '76%', left: '84%' }
  ],
  4: [
    { top: '18%', left: '22%' },
    { top: '18%', left: '78%' },
    { top: '82%', left: '22%' },
    { top: '82%', left: '78%' }
  ],
  5: [
    { top: '12%', left: '50%' },
    { top: '32%', left: '14%' },
    { top: '32%', left: '86%' },
    { top: '78%', left: '20%' },
    { top: '78%', left: '80%' }
  ],
  6: [
    { top: '14%', left: '28%' },
    { top: '14%', left: '72%' },
    { top: '46%', left: '8%' },
    { top: '46%', left: '92%' },
    { top: '80%', left: '28%' },
    { top: '80%', left: '72%' }
  ]
};

type RecognitionBadgesProps = Readonly<{
  labels: string[];
}>;

/**
 * @description Recognition labels as badges on the edge of the portrait.
 */
export default function RecognitionBadges({ labels }: RecognitionBadgesProps) {
  const drawn = labels.slice(0, MAX_PORTRAIT_BADGES);

  if (drawn.length === 0) {
    return null;
  }

  const positions = POSITIONS[drawn.length];

  return (
    <ul className='absolute inset-0 z-20' data-testid='RecognitionBadges'>
      {drawn.map((label, index) => (
        <li
          key={label}
          data-badge
          className='absolute h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2'
          style={{ top: positions[index].top, left: positions[index].left }}
        >
          <span className='flex h-full w-full items-center justify-center rounded-full bg-primary-500 px-2 text-center text-[11px] font-semibold leading-tight text-white shadow-lg ring-4 ring-white transition-transform duration-200 hover:scale-110 hover:bg-primary-600 motion-reduce:transition-none dark:bg-primary-400 dark:ring-[#24143d] dark:hover:bg-primary-300'>
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
