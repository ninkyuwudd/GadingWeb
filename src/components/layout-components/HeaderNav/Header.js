import styled from '@emotion/styled';
import { TEMPLATE } from 'constants/ThemeConstant';

const Header = styled.div(({ isDarkTheme, headerNavColor }) => ({
  left: 0,
  zIndex: 1000,
  width: '100%',
  display: 'flex',
  flex: '0 0 auto',
  position: 'fixed',
  height: TEMPLATE.HEADER_HEIGHT,
  backgroundColor: headerNavColor,
  lineHeight: `${TEMPLATE.HEADER_HEIGHT}px`,
  boxShadow: isDarkTheme
    ? '0 1px 8px -1px rgb(0 0 0 / 75%)'
    : '0 1px 4px -1px rgb(0 0 0 / 15%)',
}));

export default Header;
