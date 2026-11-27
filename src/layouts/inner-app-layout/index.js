/** @jsxImportSource @emotion/react */
import { useState } from 'react';
import { useSelector } from 'react-redux';

import utils from 'utils';
import PropTypes from 'prop-types';
import styled from '@emotion/styled';
import { css } from '@emotion/react';
import { Grid, Card, Drawer } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { BORDER, TEMPLATE, DARK_MODE } from 'constants/ThemeConstant';

const { useBreakpoint } = Grid;

const MainContent = styled.div(({ gutter, hasPageHeader }) => {
  const baseStyle = {
    width: '100%',
    padding: gutter ? 24 : 0,
    minHeight: `calc(100vh - ${TEMPLATE.CONTENT_HEIGHT_OFFSET}px - ${TEMPLATE.LAYOUT_CONTENT_GUTTER}px * 2  - 2px);`,
  };

  if (hasPageHeader) {
    baseStyle.minHeight = '75vh';
  }

  return baseStyle;
});

const SideContent = (props) => {
  const { sideContent, sideContentWidth = 250 } = props;

  const currentTheme = useSelector((state) => state.theme.currentTheme);

  return (
    <div
      style={{
        width: `${sideContentWidth}px`,
        borderInlineEnd: `1px solid ${currentTheme === 'dark' ? DARK_MODE.BORDER_BASE_COLOR : BORDER.BASE_COLOR}`,
      }}
    >
      {sideContent}
    </div>
  );
};

const SideContentMobile = (props) => {
  const { visible, sideContent, onSideContentClose } = props;
  return (
    <Drawer
      width={320}
      open={visible}
      placement="left"
      closable={false}
      onClose={onSideContentClose}
      styles={{ body: { paddingLeft: 0, paddingRight: 0 } }}
    >
      <div className="h-100">{sideContent}</div>
    </Drawer>
  );
};

export const InnerAppLayout = (props) => {
  const { pageHeader, mainContent, sideContentGutter = true } = props;
  const isMobile = !utils.getBreakPoint(useBreakpoint()).includes('lg');
  const [visible, setVisible] = useState(false);

  const close = () => {
    setVisible(false);
  };

  const openSideContentMobile = () => {
    setVisible(true);
  };

  return (
    <Card
      css={css`
        > .ant-card-body {
          display: flex;
          padding: 0px;
        }
      `}
      className="mb-0"
    >
      {isMobile ? (
        <SideContentMobile
          visible={visible}
          onSideContentClose={close}
          {...props}
        />
      ) : (
        <SideContent {...props} />
      )}
      <MainContent hasPageHeader={pageHeader} gutter={sideContentGutter}>
        {isMobile ? (
          <div
            className={`font-size-lg mb-3 ${!sideContentGutter ? 'pt-3 px-3' : ''}`}
          >
            <MenuOutlined onClick={() => openSideContentMobile()} />
          </div>
        ) : null}
        {mainContent}
      </MainContent>
    </Card>
  );
};

InnerAppLayout.propTypes = {
  border: PropTypes.bool,
  pageHeader: PropTypes.bool,
  sideContent: PropTypes.node,
  mainContent: PropTypes.node,
  sideContentGutter: PropTypes.bool,
  sideContentWidth: PropTypes.number,
};

export default InnerAppLayout;
