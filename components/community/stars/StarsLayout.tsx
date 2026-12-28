import React from 'react';

import GenericLayout from '../../layout/GenericLayout';

const SOCIAL_IMAGE = '/img/social/community.webp';

type StarsLayoutProps = Readonly<{
  title: string;
  description: string;
  hideBanner?: boolean;
  children: React.ReactNode;
}>;

/**
 * @description Shared page shell for AsyncAPI Stars.
 */
export default function StarsLayout({ title, description, hideBanner = false, children }: StarsLayoutProps) {
  return (
    <GenericLayout title={title} description={description} image={SOCIAL_IMAGE} hideBanner={hideBanner} wide>
      {children}
    </GenericLayout>
  );
}
