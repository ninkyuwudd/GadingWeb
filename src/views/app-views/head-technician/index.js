import React from 'react';

import i18n from 'lang';
import { Card } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';

const HeadTechnician = () => {
  const { t } = i18n;
  return (
    <LayoutContainer breadcrumbs={[t('pages.headTechnician')]}>
      <Card>Coming Soon</Card>
    </LayoutContainer>
  );
};

export default HeadTechnician;
