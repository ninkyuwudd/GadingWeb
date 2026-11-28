import React from 'react';
import { Link } from 'react-router-dom';

import dayjs from 'dayjs';
import { Tag } from 'antd';
import { Table } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';

const statusOptions = [
  { value: 'pending', label: 'Menunggu', badgeColor: 'warning' },
  { value: 'accepted', label: 'Diterima', badgeColor: 'lime' },
  { label: 'Ditolak', value: 'rejected', badgeColor: 'error' },
  { value: 'on_going', label: 'Outstanding', badgeColor: 'processing' },
  { value: 'on_process', badgeColor: 'purple', label: 'Proses Perbaikan' },
  {
    badgeColor: 'cyan',
    value: 'waiting_approval',
    label: 'Persetujuan Customer',
  },
  { value: 'finish', label: 'Finish', badgeColor: 'success' },
  { value: 'cancel', label: 'Cancel', badgeColor: 'red' },
];

const TableRepairHistory = ({ userId }) => {
  const { page, offset, pageSize, onPaginationChange } = usePagination();

  const filterParams = {
    page,
    size: pageSize,
    user_customer_id: userId,
  };

  const { data, isFetching } = useGetBooking({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.services_paginated?.data,
    total: data?.data_body?.services_paginated?.total,
  });

  const serviceTypeKeys = {
    SERVICES: 'Servis',
    NEW_INSTALL: 'Install Baru',
  };

  const columns = [
    {
      title: 'NO',
      dataIndex: 'number',
      render: (_, __, index) => offset + index + 1,
    },
    {
      title: 'TANGGAL BOOKING',
      dataIndex: 'booking_datetime',
      render: (value) => !!value && dayjs(value).format('DD-MM-YYYY, HH:mm'),
    },
    {
      title: 'TEKNISI',
      dataIndex: ['technician', 'name'],
    },
    {
      title: 'JADWAL PERBAIKAN',
      dataIndex: ['detail', 'schedule_datetime'],
      render: (value) => !!value && dayjs(value).format('DD-MM-YYYY, HH:mm'),
    },
    {
      title: 'NAMA MESIN',
      dataIndex: ['machine', 'master_machine', 'name'],
    },
    {
      title: 'LAYANAN',
      dataIndex: ['service_type'],
      render: (value) => serviceTypeKeys[value],
    },
    {
      title: 'ORDER STATUS',
      dataIndex: 'status_label',
      render: (value) => {
        const status = statusOptions.find((x) => x.value === value);
        return <Tag color={status.badgeColor}>{status.label}</Tag>;
      },
    },
    {
      title: 'AKSI',
      render: (row) => (
        <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${row.id}`}>Lihat</Link>
      ),
    },
  ];

  return (
    <Table
      pagination={{
        total,
        pageSize,
        current: page,
        hideOnSinglePage: true,
        showSizeChanger: false,
        onChange: onPaginationChange,
      }}
      rowKey="key"
      columns={columns}
      dataSource={rows}
      loading={isFetching}
    />
  );
};
export default TableRepairHistory;
