/** @jsxImportSource @emotion/react */
import { useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';

import { theme, Tooltip } from 'antd';
import {
  CheckOutlined,
  UpSquareOutlined,
  SnippetsOutlined,
  DownSquareOutlined,
} from '@ant-design/icons';

import { codeBoxIconCss, codeBoxActionCss } from './DemoCard.style';

const { useToken } = theme;

const CardToolbar = ({ code, expand, isExpand }) => {
  const [copied, setCopied] = useState(false);
  const [copyTooltipVisible, setCopyTooltipVisible] = useState(false);

  const { token } = useToken();

  const handleCodeCopied = () => {
    setCopied(true);
  };

  const handleCopyTooltipVisibleChange = (visible) => {
    setCopyTooltipVisible(visible);
    if (visible) {
      setCopied(false);
      return;
    }
  };

  return (
    <div css={codeBoxActionCss(token)}>
      <span css={codeBoxIconCss(token, copied && copyTooltipVisible)}>
        <Tooltip
          open={copyTooltipVisible}
          title={copied ? 'Copied' : 'Copy code'}
          onOpenChange={handleCopyTooltipVisibleChange}
        >
          <CopyToClipboard text={code} onCopy={handleCodeCopied}>
            {copied ? <CheckOutlined /> : <SnippetsOutlined />}
          </CopyToClipboard>
        </Tooltip>
      </span>
      <span onClick={expand} css={codeBoxIconCss(token)}>
        <Tooltip title={isExpand ? 'Hide code' : 'Show code'}>
          {isExpand ? <UpSquareOutlined /> : <DownSquareOutlined />}
        </Tooltip>
      </span>
    </div>
  );
};

export default CardToolbar;
