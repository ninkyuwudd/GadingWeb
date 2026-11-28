import React, { useState } from 'react';

import i18n from 'lang';
import { Card, Tabs } from 'antd';
import { BankOutlined, SmileOutlined } from '@ant-design/icons';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import UserTab from './components/user-tab';
import BranchTab from './components/branch-tab';

const UserSetting = () => {
  const { t } = i18n;
  const [activeKey, setActiveKey] = useState(1);

  const items = [
    {
      key: 1,
      children: <UserTab />,
      label: (
        <div className="d-flex align-items-center mr-0 mr-md-5">
          <SmileOutlined className="mr-3" /> Pengguna
        </div>
      ),
    },
    {
      key: 2,
      children: <BranchTab />,
      label: (
        <div className="d-flex align-items-center mr-0 mr-md-5">
          <BankOutlined className="mr-3" /> Cabang
        </div>
      ),
    },
  ];

  const tabItems = items.map((item) => ({
    ...item,
    children: activeKey === item.key && item.children,
  }));

  return (
    <LayoutContainer breadcrumbs={[t('pages.system'), t('pages.userSetting')]}>
      <Card>
        <Tabs items={tabItems} activeKey={activeKey} onChange={setActiveKey} />
      </Card>
    </LayoutContainer>
  );
};

export default UserSetting;
