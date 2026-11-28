import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetDistrict } from 'services/api/master-data/region';

const SelectDistrict = ({ onChange, regencyCode, ...props }) => {
  const { data, isFetching } = useGetDistrict({
    enabled: !!regencyCode,
    params: {
      page: 1,
      regencyCode,
      limit: 999999999,
    },
  });

  const options = _.map(data?.data_body?.districts_paginated?.data, (item) => ({
    data: item,
    value: item.code,
    label: item.district,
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

export default SelectDistrict;
