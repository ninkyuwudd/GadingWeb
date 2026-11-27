import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetVillage } from 'services/api/master-data/region';

const SelectVillage = ({ onChange, districtCode, ...props }) => {
  const { data, isFetching } = useGetVillage({
    enabled: !!districtCode,
    params: {
      page: 1,
      districtCode,
      limit: 999999999,
    },
  });

  const options = _.map(data?.data_body?.villages_paginated?.data, (item) => ({
    data: item,
    value: item.code,
    label: item.village,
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

export default SelectVillage;
