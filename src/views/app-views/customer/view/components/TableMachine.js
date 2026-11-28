import React from 'react';

import dayjs from 'dayjs';
import { Table } from 'antd';
import { useSearchMachine } from 'services/api/machine';
import { useGetTableData } from 'utils/hooks/useGetTableData';

const TableMachine = ({ userId }) => {
  const filterParams = {
    user_id: userId,
  };

  const { data, isFetching } = useSearchMachine({
    params: filterParams,
  });

  const { rows } = useGetTableData({
    data: data?.data_body?.machines_paginated?.data,
  });

  const columns = [
    {
      title: 'NO',
      dataIndex: 'number',
      render: (_, __, index) => index + 1,
    },
    // {
    //   title: 'FOTO MESIN',
    //   dataIndex: 'image_path_full',
    //   render: (value) => (
    //     <Image
    //       width={40}
    //       height={40}
    //       src={`${value}`}
    //       className="rounded"
    //       style={{ objectFit: 'cover' }}
    //     />
    //   ),
    // },
    {
      title: 'KODE MESIN',
      dataIndex: ['master_machine', 'code'],
    },
    {
      title: 'NAMA',
      dataIndex: ['master_machine', 'name'],
    },
    // {
    //   title: 'TIPE',
    //   dataIndex: 'type',
    // },
    {
      title: 'SERIAL NUMBER',
      dataIndex: 'serial_number',
    },
    {
      title: 'TANGGAL PEMBELIAN',
      dataIndex: 'purchased_date',
      render: (value) => dayjs(value).format('DD-MM-YYYY'),
    },
  ];

  return (
    <Table
      rowKey="key"
      size="small"
      columns={columns}
      dataSource={rows}
      loading={isFetching}
      pagination={{ hideOnSinglePage: true, showSizeChanger: false }}
    />
  );
};
export default TableMachine;
