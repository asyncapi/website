import type { GetStaticPaths, GetStaticProps } from 'next';
import React from 'react';

import StarShareCard from '@/components/community/stars/StarShareCard';
import StarsLayout from '@/components/community/stars/StarsLayout';
import type { Star, StarsConfig } from '@/types/pages/community/Stars';
import { findStar } from '@/utils/stars';

import starsConfigJson from '../../../../../config/STARS.json';

const starsConfig = starsConfigJson as StarsConfig;

type StarCardPageProps = Readonly<{
  star: Star;
  year: number;
}>;

/**
 * @description Shareable card for one AsyncAPI Star.
 */
export default function StarCardPage({ star, year }: StarCardPageProps) {
  return (
    <StarsLayout
      title={`${star.name} · AsyncAPI Star ${year}`}
      description={`Thank you ${star.name} for being an AsyncAPI Star ${year}.`}
      hideBanner
    >
      <StarShareCard star={star} year={year} />
    </StarsLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = starsConfig.stars.flatMap((star) =>
    star.years.map((year) => ({
      params: { year: String(year), id: star.id }
    }))
  );

  return { paths, fallback: false };
};

export const getStaticProps: GetStaticProps<StarCardPageProps> = async ({ params }) => {
  const year = Number(params?.year);
  const id = typeof params?.id === 'string' ? params.id : '';
  const star = findStar(starsConfig, id);

  if (!Number.isInteger(year) || !starsConfig.years[String(year)] || !star || !star.years.includes(year)) {
    return { notFound: true };
  }

  return { props: { star, year } };
};
