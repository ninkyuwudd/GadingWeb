import React from 'react';
import { useSelector } from 'react-redux';

import { Select } from 'antd';
import SelectBranch from 'components/shared-components/Select/SelectBranch';

const ServiceBranchSelect = (props) => {
  const user = useSelector((state) => state.auth.user);
  if (user?.type === 'SUPER_ADMIN')
    return <SelectBranch {...props} allowClear />;
  const selectProps = {
    ...props,
    placeholder: 'Semua cabang yang diizinkan',
    options: (user?.branches || []).map((branch) => ({
      value: branch.id,
      label: branch.name,
    })),
  };
  return <Select {...selectProps} allowClear />;
};

export default ServiceBranchSelect;
