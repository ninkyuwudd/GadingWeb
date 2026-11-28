import React from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Select } from 'antd';
import { useGetRole } from 'services/api/role';

const SelectRole = ({ onChange, ...props }) => {
  const { data, isFetching } = useGetRole();

  const options = _.map(data?.data_body?.roles, (item) => ({
    data: item,
    value: item.id,
    label: item.name_alias,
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

export default SelectRole;
