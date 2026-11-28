import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetProvince } from 'services/api/master-data/region';

const SelectProvince = ({ onChange, ...props }) => {
  const { data, isFetching } = useGetProvince({
    params: {
      page: 1,
      limit: 999999999,
    },
  });

  const options = _.map(data?.data_body?.provinces_paginated?.data, (item) => ({
    data: item,
    value: item.code,
    label: item.province,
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

export default SelectProvince;
