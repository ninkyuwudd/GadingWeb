import React from 'react';
import { connect } from 'react-redux';

import styled from '@emotion/styled';
import { CloseOutlined } from '@ant-design/icons';
import { TEMPLATE, FONT_SIZES } from 'constants/ThemeConstant';

import SearchInput from './SearchInput';

const SeachWrapper = styled.div(({ active, headerBg }) => ({
  width: '100%',
  display: 'flex',
  padding: '0 1.5rem',
  position: 'absolute',
  alignItems: 'center',
  fontSize: FONT_SIZES.LG,
  backgroundColor: headerBg,
  transition: 'all 0.3s ease',
  height: TEMPLATE.HEADER_HEIGHT,
  justifyContent: 'space-between',
  top: active ? 0 : -TEMPLATE.HEADER_HEIGHT,
}));

export const NavSearch = (props) => {
  const { mode, close, active, currentTheme, headerNavColor } = props;

  const headerBgBase =
    currentTheme === 'dark'
      ? TEMPLATE.HEADER_BG_DEFAULT_COLOR_DARK
      : TEMPLATE.HEADER_BG_DEFAULT_COLOR_LIGHT;

  return (
    <SeachWrapper
      mode={mode}
      active={active}
      headerBg={headerNavColor || headerBgBase}
    >
      <SearchInput mode={mode} close={close} active={active} />
      <div onClick={close} className="nav-close">
        <CloseOutlined />
      </div>
    </SeachWrapper>
  );
};

const mapStateToProps = ({ theme }) => {
  const { headerNavColor } = theme;
  return { headerNavColor };
};

export default connect(mapStateToProps, {})(NavSearch);
