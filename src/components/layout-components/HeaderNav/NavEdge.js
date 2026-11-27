import styled from '@emotion/styled';

const NavEdge = styled.div(({ left, right }) => {
  if (left) {
    return {
      display: 'flex',
    };
  }

  if (right) {
    return {
      display: 'flex',
      padding: '0 1rem',
      marginLeft: 'auto',
    };
  }

  return {};
});

export default NavEdge;
