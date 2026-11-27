import React from 'react';

import { Avatar } from 'antd';
import PropTypes from 'prop-types';

const renderAvatar = (props) => {
  return (
    <Avatar {...props} className={`ant-avatar-${props.type}`}>
      {props.text}
    </Avatar>
  );
};

export const AvatarStatus = (props) => {
  const {
    id,
    src,
    gap,
    name,
    type,
    icon,
    size,
    text,
    shape,
    suffix,
    subTitle,
    onNameClick,
  } = props;
  return (
    <div className="avatar-status d-flex align-items-center">
      {renderAvatar({ src, gap, icon, type, size, text, shape })}
      <div className="ml-2">
        <div>
          {onNameClick ? (
            <div
              className="avatar-status-name clickable"
              onClick={() => onNameClick({ id, src, name, subTitle })}
            >
              {name}
            </div>
          ) : (
            <div className="avatar-status-name">{name}</div>
          )}
          <span>{suffix}</span>
        </div>
        <div className="text-muted avatar-status-subtitle">{subTitle}</div>
      </div>
    </div>
  );
};

AvatarStatus.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string,
  type: PropTypes.string,
  onNameClick: PropTypes.func,
};

export default AvatarStatus;
