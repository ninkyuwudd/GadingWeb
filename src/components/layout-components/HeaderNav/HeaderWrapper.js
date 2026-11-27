import styled from '@emotion/styled';

const HeaderWrapper = styled.div(({ isNavTop }) => ({
  width: '100%',
  display: 'flex',
  ...(isNavTop ? { margin: 'auto', maxWidth: isNavTop } : {}),
}));

export default HeaderWrapper;
