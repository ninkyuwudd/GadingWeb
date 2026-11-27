import React from 'react';

import { Progress } from 'antd';
import PropTypes from 'prop-types';
import Card from 'components/shared-components/Card';

export const GoalWidget = ({
  size,
  title,
  value,
  extra,
  subtitle,
  strokeWidth,
}) => {
  return (
    <Card>
      <div className="text-center">
        {title && <h4 className="mb-3 font-weight-bold">{title}</h4>}
        <Progress
          size={size}
          percent={value}
          type="dashboard"
          strokeWidth={strokeWidth}
        />
        <div
          style={{ maxWidth: `${size + 30}px` }}
          className={`mt-2 mx-auto text-muted ${extra ? 'mb-3' : ''}`}
        >
          {subtitle}
        </div>
        {extra}
      </div>
    </Card>
  );
};

GoalWidget.propTypes = {
  size: PropTypes.number,
  value: PropTypes.number,
  subtitle: PropTypes.string,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
  extra: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
};

GoalWidget.defaultProps = {
  size: 150,
  strokeWidth: 4,
};

export default GoalWidget;
