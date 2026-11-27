import React from 'react';

import i18n from 'lang';
import { Card } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';

const Technician = () => {
  const { t } = i18n;
  return (
    <LayoutContainer breadcrumbs={[t('pages.technician')]}>
      <Card>Coming Soon</Card>
    </LayoutContainer>
  );
};

export default Technician;
