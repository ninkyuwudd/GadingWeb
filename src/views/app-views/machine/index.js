import React, { useState } from 'react';

import i18n from 'lang';
import { Tabs, Card } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import TableMachine from './components/TableMachine';
import TableCategory from './components/TableCategory';

const Machine = () => {
  const { t } = i18n;
  const [activeTabs, setActiveTabs] = useState('1');
  const onChange = (key) => {
    setActiveTabs(key);
  };
  const items = [
    {
      key: '1',
      label: [t('machine.tabs.title')],
      children: activeTabs === '1' && <TableMachine />,
    },
    {
      key: '2',
      label: [t('machine.tabs2.title')],
      children: activeTabs === '2' && <TableCategory />,
    },
  ];
  return (
    <LayoutContainer breadcrumbs={[t('pages.machine')]}>
      <Card>
        <Tabs items={items} onChange={onChange} />
      </Card>
    </LayoutContainer>
  );
};

export default Machine;
