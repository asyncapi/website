import type { GetStaticPaths, GetStaticProps } from 'next';
import React from 'react';

import StarsDirectory from '@/components/community/stars/StarsDirectory';
import StarsLayout from '@/components/community/stars/StarsLayout';
import type { StarsConfig } from '@/types/pages/community/Stars';
import { listYears } from '@/utils/stars';

import starsConfigJson from '../../../../config/STARS.json';

const starsConfig = starsConfigJson as StarsConfig;

type StarsYearPageProps = Readonly<{
  year: number;
}>;

/**
 * @description One class year of AsyncAPI Stars.
 */
export default function StarsYearPage({ year }: StarsYearPageProps) {
  const meta = starsConfig.years[String(year)];

  return (
    <StarsLayout title={meta?.title || `Class of ${year}`} description={meta?.description || 'AsyncAPI Stars'}>
      <StarsDirectory activeYear={year} />
    </StarsLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: listYears(starsConfig).map((year) => ({ params: { year: String(year) } })),
    fallback: false
  };
};

export const getStaticProps: GetStaticProps<StarsYearPageProps> = async ({ params }) => {
  const year = Number(params?.year);

  if (!Number.isInteger(year) || !starsConfig.years[String(year)]) {
    return { notFound: true };
  }

  return { props: { year } };
};
