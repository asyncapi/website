import React from 'react';

import StarsDirectory from '@/components/community/stars/StarsDirectory';
import StarsLayout from '@/components/community/stars/StarsLayout';

const DESCRIPTION = 'Celebrate community members recognized for their help throughout the year.';

/**
 * @description Directory of every AsyncAPI Star.
 */
export default function StarsIndexPage() {
  return (
    <StarsLayout title='AsyncAPI Stars' description={DESCRIPTION}>
      <StarsDirectory activeYear={null} />
    </StarsLayout>
  );
}
