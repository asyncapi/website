import type { GetStaticPaths, GetStaticProps } from 'next';
import React from 'react';

import StarProfile from '@/components/community/stars/StarProfile';
import StarsLayout from '@/components/community/stars/StarsLayout';
import type { Star, StarsConfig } from '@/types/pages/community/Stars';
import { findStar } from '@/utils/stars';

import starsConfigJson from '../../../../config/STARS.json';

const starsConfig = starsConfigJson as StarsConfig;

type StarProfilePageProps = Readonly<{
  star: Star;
  year: number;
}>;

/**
 * @description Profile page for one AsyncAPI Star.
 */
export default function StarProfilePage({ star, year }: StarProfilePageProps) {
  return (
    <StarsLayout
      title={`${star.name} · AsyncAPI Stars`}
      description={`${star.name}, AsyncAPI Star ${year}.`}
      hideBanner
    >
      <StarProfile star={star} year={year} summary={starsConfig.years[String(year)]?.description} />
    </StarsLayout>
  );
}

export const getStaticPaths: GetStaticPaths = () => {
  const paths = starsConfig.stars.flatMap((star) =>
    star.years.map((year) => ({
      params: { year: String(year), id: star.id }
    }))
  );

  return { paths, fallback: false };
};

export const getStaticProps: GetStaticProps<StarProfilePageProps> = ({ params }) => {
  const year = Number(params?.year);
  const id = typeof params?.id === 'string' ? params.id : '';
  const star = findStar(starsConfig, id);

  if (!Number.isInteger(year) || !starsConfig.years[String(year)] || !star?.years?.includes(year)) {
    return { notFound: true };
  }

  return { props: { star, year } };
};
