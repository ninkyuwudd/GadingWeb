import React from 'react';

import { Steps } from 'antd';

const StatusSteps = ({ status = 'accepted' }) => {
  const statusList = [
    {
      value: 'accepted',
      label: 'Penerimaan',
    },
    {
      label: 'Proses',
      value: 'on_going',
    },
    {
      label: 'Perbaikan',
      value: 'on_process',
    },
    {
      value: 'waiting_approval',
      label: 'Persetujuan Konsumen',
    },
    {
      value: 'finish',
      label: 'Selesai',
    },
  ];

  const items = statusList.map((item) => ({ description: item.label }));
  const current = statusList.findIndex((item) => item.value === status);

  return (
    <Steps
      items={items}
      current={current}
      labelPlacement="vertical"
      progressDot
    />
  );
};

export default StatusSteps;
