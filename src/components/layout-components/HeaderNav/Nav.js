import styled from '@emotion/styled';

const Nav = styled.div(({ navWidth }) => ({
  display: 'flex',
  position: 'relative',
  transition: 'all .2s ease',
  justifyContent: 'space-between',
  width: `calc(100% - ${navWidth})`,
}));

export default Nav;
