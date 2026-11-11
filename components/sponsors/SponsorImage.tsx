import Image from 'next/image';
import React from 'react';
import { twMerge } from 'tailwind-merge';

interface SponsorImageProps {
  readonly src: string;
  readonly alt?: string;
  readonly className?: string;
  readonly width?: number;
  readonly height?: number;
  readonly 'data-testid'?: string;
}

/**
 * A component that displays sponsor logos with consistent dimensions
 */
export default function SponsorImage({
  src,
  alt = 'Sponsor logo',
  className,
  width = 200,
  height = 48,
  'data-testid': dataTestId
}: SponsorImageProps) {
  return (
    <div className='flex size-full items-center justify-center'>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        data-testid={dataTestId}
        className={twMerge('max-h-9 sm:max-h-12 w-auto object-contain', className)}
      />
    </div>
  );
}
