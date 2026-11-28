import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetAllMachine } from 'services/api/machine';

const SelectMachine = ({ onChange, ...props }) => {
  const filterParams = {
    page: 1,
    size: 999999999,
    is_active: true,
  };

  const { data, isFetching } = useGetAllMachine({
    params: filterParams,
  });

  const options = _.map(
    data?.data_body?.master_machine_paginated?.data,
    (item) => ({
      data: item,
      value: item.id,
      label: item.name,
    })
  );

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

export default SelectMachine;
