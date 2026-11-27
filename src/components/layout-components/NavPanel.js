import React, { useState } from 'react';

import { Drawer } from 'antd';
import { DIR_RTL } from 'constants/ThemeConstant';
import { SettingOutlined } from '@ant-design/icons';

import NavItem from './NavItem';
import ThemeConfigurator from './ThemeConfigurator';

export const NavPanel = ({ mode, direction }) => {
  const [open, setOpen] = useState(false);

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = () => {
    setOpen(false);
  };

  return (
    <>
      <NavItem mode={mode} onClick={showDrawer}>
        <SettingOutlined className="nav-icon mr-0" />
      </NavItem>
      <Drawer
        width={350}
        open={open}
        onClose={onClose}
        title="Theme Config"
        placement={direction === DIR_RTL ? 'left' : 'right'}
      >
        <ThemeConfigurator />
      </Drawer>
    </>
  );
};

export default NavPanel;
