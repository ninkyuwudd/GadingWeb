import React from 'react';

import dayjs from 'dayjs';
import { Card, Alert, Table } from 'antd';
import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

const TechnicianLocations = ({ branchId }) => {
  const { data, isError, isFetching } = useQuery({
    refetchInterval: 30000,
    queryKey: ['technician-locations', branchId],
    queryFn: () =>
      service.get('/api/v1/admin/service/technician-locations', {
        params: { branch_id: branchId || undefined },
      }),
  });
  const columns = [
    { title: 'Booking', dataIndex: 'booking_code' },
    { title: 'Teknisi', dataIndex: 'technician_name' },
    { title: 'Pelanggan', dataIndex: 'customer_name' },
    { title: 'Lokasi', dataIndex: 'location' },
    {
      title: 'Akurasi',
      dataIndex: 'accuracy_meters',
      render: (value) =>
        value != null ? `±${Number(value).toFixed(0)} m` : '-',
    },
    {
      title: 'Koordinat',
      render: (_, row) => {
        if (row.latitude == null || row.longitude == null) return '-';
        const coordinates = `${row.latitude},${row.longitude}`;
        return (
          <a
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`}
          >
            {coordinates}
          </a>
        );
      },
    },
    {
      dataIndex: 'recorded_at',
      title: 'Terakhir dikirim',
      render: (value) =>
        value ? dayjs(value).format('DD-MM-YYYY HH:mm:ss') : '-',
    },
  ];
  return (
    <Card title="Lokasi Terakhir Teknisi">
      <p>
        Menampilkan lokasi terakhir yang dikirim teknisi untuk pekerjaan aktif.
        Tabel diperbarui setiap 30 detik; posisi hanya berubah saat perangkat
        mengirim lokasi.
      </p>
      {isError && (
        <Alert
          type="error"
          message="Lokasi teknisi tidak dapat dimuat."
          showIcon
        />
      )}
      <Table
        size="small"
        columns={columns}
        rowKey="service_id"
        scroll={{ x: 700 }}
        loading={isFetching}
        dataSource={data?.data_body?.locations || []}
      />
    </Card>
  );
};

export default TechnicianLocations;
