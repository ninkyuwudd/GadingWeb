import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetBranch } from 'services/api/branch';

const SelectBranch = ({ onChange, ...props }) => {
  const { data, isFetching } = useGetBranch({ params: { size: 10000 } });

  const options = _.map(data?.data_body?.branches_paginated?.data, (item) => ({
    data: item,
    value: item.id,
    label: item.name,
  }));

  return (
    <Select
      {...props}
      options={options}
      placeholder="Pilih"
      onChange={onChange}
      loading={isFetching}
      filterOption={Utils.filterOption}
      showSearch
    />
  );
};

export default SelectBranch;
