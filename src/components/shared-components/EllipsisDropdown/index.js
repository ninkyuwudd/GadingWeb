import React from 'react';

import PropTypes from 'prop-types';
import { Menu, Dropdown } from 'antd';
import { EllipsisOutlined } from '@ant-design/icons';

const EllipsisDropdown = (props) => {
  return (
    <Dropdown
      trigger={['click']}
      overlay={props.menu}
      placement={props.placement}
    >
      <div className="ellipsis-dropdown">
        <EllipsisOutlined />
      </div>
    </Dropdown>
  );
};

EllipsisDropdown.propTypes = {
  trigger: PropTypes.string,
  placement: PropTypes.string,
};

EllipsisDropdown.defaultProps = {
  menu: <Menu />,
  trigger: 'click',
  placement: 'bottomRight',
};

export default EllipsisDropdown;
