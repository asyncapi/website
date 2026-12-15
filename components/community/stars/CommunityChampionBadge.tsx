import React from 'react';

const BADGE_SRC = '/img/stars/community-champion.png';
const BADGE_HREF = 'https://www.holopin.io/sticker/cm9sqpuco89820cjscmppqm99';

type CommunityChampionBadgeProps = Readonly<{
  size: 'card' | 'profile';
}>;

/**
 * @description Community Champion sticker. Every star receives it.
 * The card size stays inside the downloaded picture. The profile size is large enough to read.
 */
export default function CommunityChampionBadge({ size }: CommunityChampionBadgeProps) {
  const imageClass =
    size === 'card'
      ? 'h-[5.5rem] w-[5.5rem] drop-shadow-lg sm:h-28 sm:w-28'
      : 'h-20 w-20 drop-shadow-md sm:h-24 sm:w-24';
  const focusClass = size === 'card' ? 'focus-visible:outline-white' : 'focus-visible:outline-primary-500';

  return (
    <a
      href={BADGE_HREF}
      target='_blank'
      rel='noreferrer'
      className={`inline-flex shrink-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${focusClass}`}
      data-testid='CommunityChampionBadge'
    >
      <img src={BADGE_SRC} alt='AsyncAPI Community Champion badge' data-star-badge='' className={imageClass} />
    </a>
  );
}
