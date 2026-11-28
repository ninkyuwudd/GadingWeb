import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useSearchCity } from 'services/api/master-data';

const SelectSearchCity = ({ onChange, ...props }) => {
  const { data, isFetching } = useSearchCity({
    params: {
      page: 1,
      size: 999999999,
    },
  });

  const options = _.map(data?.data_body?.cities_paginated?.data, (item) => ({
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

export default SelectSearchCity;
