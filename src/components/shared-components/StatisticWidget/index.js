import React from 'react';

import PropTypes from 'prop-types';
import Card from 'components/shared-components/Card';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const StatisticWidget = ({ title, value, status, prefix, subtitle }) => {
  return (
    <Card>
      {title && <h4 className="mb-0">{title}</h4>}
      <div className={`${prefix ? 'd-flex' : ''} ${title ? 'mt-3' : ''}`}>
        {prefix ? <div className="mr-2">{prefix}</div> : null}
        <div>
          <div className="d-flex align-items-center">
            <h1 className="mb-0 font-weight-bold">{value}</h1>
            {status ? (
              <span
                className={`font-size-md font-weight-bold ml-3 ${status !== 0 && status > 0 ? 'text-success' : 'text-danger'}`}
              >
                {status}
                {status !== 0 && status > 0 ? (
                  <ArrowUpOutlined />
                ) : (
                  <ArrowDownOutlined />
                )}
              </span>
            ) : null}
          </div>
          {subtitle && <div className="text-gray-light mt-1">{subtitle}</div>}
        </div>
      </div>
    </Card>
  );
};

StatisticWidget.propTypes = {
  value: PropTypes.string,
  status: PropTypes.number,
  prefix: PropTypes.element,
  subtitle: PropTypes.string,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
};

export default StatisticWidget;
