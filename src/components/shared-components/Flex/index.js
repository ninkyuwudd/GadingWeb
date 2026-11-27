import styled from '@emotion/styled';

const Flex = styled.div(
  ({ gap, margin, padding, alignItems, flexDirection, justifyContent }) => {
    const baseStyle = {
      display: 'flex',
      alignItems: alignItems,
      justifyContent: justifyContent,
      gap: typeof gap === 'number' ? `${gap}px` : gap,
    };

    if (flexDirection) {
      baseStyle.flexDirection = flexDirection;
    }

    if (padding) {
      baseStyle.padding = padding;
    }

    if (margin) {
      baseStyle.margin = margin;
    }

    return { ...baseStyle };
  }
);

export default Flex;
