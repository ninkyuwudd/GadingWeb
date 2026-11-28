import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import utils from 'utils';
import { Grid } from 'antd';
import styled from '@emotion/styled';
import { TEMPLATE } from 'constants/ThemeConstant';
import { APP_NAME, APP_PREFIX_PATH } from 'configs/AppConfig';
import {
  NAV_TYPE_TOP,
  SIDE_NAV_WIDTH,
  SIDE_NAV_COLLAPSED_WIDTH,
} from 'constants/ThemeConstant';

const LogoWrapper = styled.div(() => ({
  display: 'flex',
  padding: '0 1rem',
  alignItems: 'center',
  transition: 'all .2s ease',
  height: TEMPLATE.HEADER_HEIGHT,
  backgroundColor: 'transparent',
}));

const { useBreakpoint } = Grid;

export const Logo = ({ logoType, mobileLogo }) => {
  const isMobile = !utils.getBreakPoint(useBreakpoint()).includes('lg');

  const navCollapsed = useSelector((state) => state.theme.navCollapsed);
  const navType = useSelector((state) => state.theme.navType);

  const getLogoWidthGutter = () => {
    const isNavTop = navType === NAV_TYPE_TOP ? true : false;
    if (isMobile && !mobileLogo) {
      return 0;
    }
    if (isNavTop) {
      return 'auto';
    }
    if (navCollapsed) {
      return `${SIDE_NAV_COLLAPSED_WIDTH}px`;
    } else {
      return `${SIDE_NAV_WIDTH}px`;
    }
  };

  const getLogo = () => {
    if (logoType === 'light') {
      if (navCollapsed) {
        return '/img/logo-sm-white.png';
      }
      return '/img/logo-white.png';
    }

    if (navCollapsed) {
      return '/img/logo-sm.png';
    }
    return '/img/logo.png';
  };

  return (
    <LogoWrapper
      style={{ width: `${getLogoWidthGutter()}` }}
      className={isMobile && !mobileLogo ? 'd-none' : 'logo'}
    >
      <Link to={`${APP_PREFIX_PATH}/dashboard`}>
        <img
          src={getLogo()}
          alt={`${APP_NAME} logo`}
          style={{ width: navCollapsed ? '35px' : '130px' }}
        />
      </Link>
    </LogoWrapper>
  );
};

export default Logo;
