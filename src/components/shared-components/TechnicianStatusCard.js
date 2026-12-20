import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { Tag, Card, Space, Table, Button } from 'antd';
import { useTechnicianStatus } from 'services/api/technician-overview';
import SelectBranch from 'components/shared-components/Select/SelectBranch';

export const TECHNICIAN_STATUS = {
  inactive: { color: 'default', label: 'Nonaktif' },
  idle: { color: 'green', label: 'Tidak ada pekerjaan' },
  service: { color: 'blue', label: 'Servis berlangsung' },
  assigned: { color: 'orange', label: 'Sedang ditugaskan' },
};

const sinceText = (row) => {
  if (!row.since) return row.status === 'idle' ? 'Belum ada servis' : '-';
  const time = dayjs(row.since);
  const when = time.isSame(dayjs(), 'day')
    ? time.format('HH:mm')
    : time.format('DD/MM HH:mm');
  if (row.status === 'service') return `Mulai ${when}`;
  if (row.status === 'assigned') return `Ditugaskan ${when}`;
  return `Selesai ${when}`;
};

/** Dashboard card: what each technician is doing now. */
const TechnicianStatusCard = ({ className }) => {
  const userType = useSelector((state) => state.auth.user?.type);
  // Kepala Teknisi opens bookings from their own menu.
  const bookingBase =
    userType === 'HEAD_TECH' ? 'head-technician/booking' : 'admin-cs/booking';
  const [branchId, setBranchId] = useState();
  const [status, setStatus] = useState();
  const { data, isFetching } = useTechnicianStatus({
    status,
    branch_id: branchId,
  });
  const body = data?.data_body;
  const counts = body?.counts || {};
  const filters = [
    { key: undefined, label: 'Semua', count: counts.all },
    ...['idle', 'assigned', 'service'].map((key) => ({
      key,
      count: counts[key],
      label: TECHNICIAN_STATUS[key].label,
    })),
  ];
  const columns = [
    {
      title: 'Teknisi',
      dataIndex: 'name',
      render: (name, row) => (
        <Link to={`${APP_PREFIX_PATH}/technician-profile/${row.id}`}>
          {name}
        </Link>
      ),
    },
    { title: 'Cabang', dataIndex: 'branch' },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (value) => (
        <Tag color={TECHNICIAN_STATUS[value]?.color}>
          {TECHNICIAN_STATUS[value]?.label}
        </Tag>
      ),
    },
    {
      dataIndex: 'job',
      title: 'Pekerjaan saat ini',
      render: (job, row) =>
        job ? (
          <span>
            <Link to={`${APP_PREFIX_PATH}/${bookingBase}/${job.id}`}>
              {job.booking_code}
            </Link>
            {job.customer ? ` · ${job.customer}` : ''}
            {job.waiting_approval ? ' · menunggu persetujuan' : ''}
            {row.open_jobs > 1 ? ` (+${row.open_jobs - 1} lainnya)` : ''}
          </span>
        ) : (
          '-'
        ),
    },
    { key: 'since', title: 'Sejak', render: (row) => sinceText(row) },
  ];
  return (
    <Card
      extra={
        <SelectBranch
          value={branchId}
          onChange={setBranchId}
          style={{ minWidth: 220 }}
          placeholder="Semua cabang"
          allowClear
        />
      }
      className={className}
      title="Status Teknisi"
    >
      <Space className="mb-3" wrap>
        {filters.map((item) => (
          <Button
            key={item.label}
            onClick={() => setStatus(item.key)}
            type={status === item.key ? 'primary' : 'default'}
          >
            {item.label} {item.count ?? 0}
          </Button>
        ))}
      </Space>
      <Table
        rowKey="id"
        size="middle"
        columns={columns}
        loading={isFetching && !body}
        scroll={{ x: 'max-content' }}
        dataSource={body?.technicians || []}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
      />
    </Card>
  );
};

export default TechnicianStatusCard;
