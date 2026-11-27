import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetRegency } from 'services/api/master-data/region';

const SelectRegency = ({ onChange, provinceCode, ...props }) => {
  const { data, isFetching } = useGetRegency({
    enabled: !!provinceCode,
    params: {
      page: 1,
      provinceCode,
      limit: 999999999,
    },
  });

  const options = _.map(data?.data_body?.regencies_paginated?.data, (item) => ({
    data: item,
    value: item.code,
    label: `${item.type} ${item.regency}`,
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

export default SelectRegency;
