import React from 'react';

import { Card, Avatar } from 'antd';

import Flex from '../Flex';
import CustomStatistic from '../CustomStatistic';

const DataDisplayWidget = (props) => {
  const { size, icon, value, title, color, vertical, avatarSize } = props;
  const customStatisticProps = { size, value, title };
  return (
    <Card>
      <Flex alignItems="center" flexDirection={vertical ? 'column' : 'row'}>
        <Avatar
          icon={icon}
          shape="square"
          size={avatarSize}
          className={`ant-avatar-${color}`}
        />
        <div className={vertical ? 'mt-3 text-center' : 'ml-3'}>
          <CustomStatistic {...customStatisticProps} />
        </div>
      </Flex>
    </Card>
  );
};

DataDisplayWidget.defaultProps = {
  avatarSize: 50,
  vertical: false,
};

export default DataDisplayWidget;
