import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import dayjs from 'dayjs';
import { Tag } from 'antd';
import { Table } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import ServiceExportButton from 'components/shared-components/ServiceExportButton';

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

const TableRepairHistory = ({ userId, machineId }) => {
  const userType = useSelector((state) => state.auth.user?.type);
  const bookingPath = userType === 'HEAD_TECH' ? 'head-technician' : 'admin-cs';
  const { page, offset, pageSize, onPaginationChange } = usePagination();

  const filterParams = {
    page,
    size: pageSize,
    user_customer_id: userId,
    machine_id: machineId || undefined,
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
      title: 'NO. WO',
      dataIndex: 'booking_code',
    },
    {
      dataIndex: ['branch', 'name'],
      title: 'CABANG PENANGGUNG JAWAB',
      render: (value) => value || 'Belum diketahui',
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
      title: 'SERIAL',
      render: (value) => value || '-',
      dataIndex: ['machine', 'serial_number'],
    },
    {
      title: 'KELUHAN',
      render: (value) => value || '-',
      dataIndex: ['detail', 'problem'],
    },
    {
      title: 'TINDAKAN',
      render: (value) => value || '-',
      dataIndex: ['detail', 'description'],
    },
    {
      title: 'SELESAI PERBAIKAN',
      dataIndex: ['detail', 'finish_datetime'],
      render: (value) =>
        value ? dayjs(value).format('DD-MM-YYYY, HH:mm') : '-',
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
        return (
          <Tag color={status?.badgeColor}>{status?.label || value || '-'}</Tag>
        );
      },
    },
    {
      title: 'AKSI',
      render: (row) => (
        <Link to={`${APP_PREFIX_PATH}/${bookingPath}/booking/${row.id}`}>
          Lihat
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="mb-3">
        <ServiceExportButton params={filterParams} />
      </div>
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
        scroll={{ x: 'max-content' }}
      />
    </>
  );
};
export default TableRepairHistory;
