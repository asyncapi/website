import React, { useState } from 'react';

import { getAvatarUrl, getInitials } from '@/utils/stars';

type StarAvatarProps = Readonly<{
  name: string;
  github?: string;
  githubId?: number | null;
  className: string;
}>;

/**
 * @description Portrait for a star. Uses the GitHub photo when it loads, otherwise initials.
 */
export default function StarAvatar({ name, github, githubId, className }: StarAvatarProps) {
  const url = getAvatarUrl({ github, githubId });
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(url) && failedUrl !== url;
  const frame = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-100 font-heading font-semibold text-primary-600 ring-4 ring-primary-500 dark:bg-primary-500/20 dark:text-primary-200 ${className}`;

  if (!showImage || !url) {
    return (
      <span className={frame} aria-hidden='true' data-testid='StarAvatar-initials'>
        {getInitials(name)}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt=''
      className={`${frame} object-cover`}
      data-testid='StarAvatar-image'
      onError={() => setFailedUrl(url)}
    />
  );
}
