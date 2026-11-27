import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Scrollbars } from 'react-custom-scrollbars-2';

import { Drawer } from 'antd';
import Flex from 'components/shared-components/Flex';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { NAV_TYPE_SIDE } from 'constants/ThemeConstant';
import { onMobileNavToggle } from 'store/slices/themeSlice';

import Logo from './Logo';
import MenuContent from './MenuContent';

export const MobileNav = ({ routeInfo, hideGroupTitle }) => {
  const dispatch = useDispatch();
  const currentTheme = useSelector((state) => state.theme.currentTheme);
  const mobileNav = useSelector((state) => state.theme.mobileNav);

  const menuContentprops = { routeInfo, hideGroupTitle };

  const onClose = () => {
    dispatch(onMobileNavToggle(false));
  };

  return (
    <Drawer
      width={300}
      placement="left"
      closable={false}
      open={mobileNav}
      onClose={onClose}
      styles={{ body: { padding: 5 } }}
    >
      <Flex className="h-100" flexDirection="column">
        <Flex alignItems="center" justifyContent="space-between">
          <Logo
            mobileLogo={true}
            logoType={currentTheme === 'dark' ? 'light' : 'dark'}
          />
          <div className="px-3" onClick={() => onClose()}>
            <ArrowLeftOutlined />
          </div>
        </Flex>
        <div className="h-100">
          <Scrollbars autoHide>
            <MenuContent type={NAV_TYPE_SIDE} {...menuContentprops} />
          </Scrollbars>
        </div>
      </Flex>
    </Drawer>
  );
};

export default MobileNav;
