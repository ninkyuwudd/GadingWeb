import React from 'react';
import { useSelector } from 'react-redux';

import { Select } from 'antd';
import SelectBranch from 'components/shared-components/Select/SelectBranch';

const ServiceBranchSelect = (props) => {
  const user = useSelector((state) => state.auth.user);
  if (user?.type === 'SUPER_ADMIN')
    return <SelectBranch {...props} allowClear />;
  return (
    <Select
      {...props}
      options={(user?.branches || []).map((branch) => ({
        value: branch.id,
        label: branch.name,
      }))}
      placeholder="Semua cabang yang diizinkan"
      allowClear
    />
  );
};

export default ServiceBranchSelect;
