import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useTechnicianProfile } from 'services/api/technician-overview';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { TECHNICIAN_STATUS } from 'components/shared-components/TechnicianStatusCard';
import {
  Col,
  Row,
  Tag,
  Card,
  Rate,
  Alert,
  Empty,
  Table,
  Skeleton,
  Statistic,
  DatePicker,
} from 'antd';

const statusLabels = {
  finish: 'Selesai',
  pending: 'Menunggu',
  rejected: 'Ditolak',
  accepted: 'Diterima',
  cancel: 'Dibatalkan',
  on_going: 'Ditugaskan',
  on_process: 'Servis berlangsung',
  waiting_approval: 'Menunggu persetujuan',
};
const dateTime = (value) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-';

const TechnicianProfile = () => {
  const { id } = useParams();
  const userType = useSelector((state) => state.auth.user?.type);
  // Kepala Teknisi opens bookings from their own menu.
  const bookingBase =
    userType === 'HEAD_TECH' ? 'head-technician/booking' : 'admin-cs/booking';
  const [period, setPeriod] = useState(() => [
    dayjs().startOf('month'),
    dayjs(),
  ]);
  const { data, isError, isFetching } = useTechnicianProfile(id, {
    date_to: period?.[1]?.format('YYYY-MM-DD'),
    date_from: period?.[0]?.format('YYYY-MM-DD'),
  });
  const body = data?.data_body;
  const technician = body?.technician;
  const summary = body?.summary || {};
  const current = body?.current;

  if (!['ADMIN', 'HEAD_TECH', 'SUPER_ADMIN'].includes(userType)) {
    return (
      <LayoutContainer>
        <Alert
          type="warning"
          message="Halaman ini hanya untuk admin dan kepala teknisi."
          showIcon
        />
      </LayoutContainer>
    );
  }

  const bookingLink = (row) => (
    <Link to={`${APP_PREFIX_PATH}/${bookingBase}/${row.id}`}>
      {row.booking_code}
    </Link>
  );
  const jobColumns = [
    { render: bookingLink, title: 'No. Pesanan' },
    { title: 'Dibuat', render: dateTime, dataIndex: 'created_at' },
    { title: 'Cabang', dataIndex: 'branch' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { title: 'Mesin', dataIndex: 'machine' },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (value) => statusLabels[value] || value,
    },
    { render: dateTime, title: 'Selesai service', dataIndex: 'finished_at' },
    {
      title: 'Rating',
      dataIndex: 'rating',
      render: (value) =>
        value ? <Rate value={value} disabled allowHalf /> : '-',
    },
  ];

  return (
    <LayoutContainer>
      {isError && (
        <Alert
          type="error"
          message="Profil teknisi tidak dapat dimuat."
          showIcon
        />
      )}
      <Card>
        {!technician ? (
          <Skeleton active={isFetching} />
        ) : (
          <Row align="middle" gutter={[24, 16]}>
            <Col md={14} xs={24}>
              <h2 className="mb-1">{technician.name}</h2>
              <div className="text-muted">
                {technician.type === 'HEAD_TECH' ? 'Kepala Teknisi' : 'Teknisi'}{' '}
                · {technician.branches.map((b) => b.name).join(', ') || '-'}
              </div>
              <div className="text-muted">
                {[technician.mobile_number, technician.email]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </Col>
            <Col md={10} xs={24} className="text-md-right">
              <Tag
                color={
                  TECHNICIAN_STATUS[
                    technician.is_active ? current?.status : 'inactive'
                  ]?.color
                }
              >
                {
                  TECHNICIAN_STATUS[
                    technician.is_active ? current?.status : 'inactive'
                  ]?.label
                }
              </Tag>
              {current?.job && (
                <div className="mt-2">
                  Sedang memegang {bookingLink(current.job)}
                  {current.job.customer ? ` · ${current.job.customer}` : ''}
                </div>
              )}
            </Col>
          </Row>
        )}
      </Card>
      <Card
        extra={
          <DatePicker.RangePicker
            value={period}
            allowClear={false}
            onChange={setPeriod}
            disabledDate={(date) => date && date.isAfter(dayjs().endOf('day'))}
          />
        }
        title="Ringkasan periode"
      >
        <Row gutter={[16, 16]}>
          <Col md={4} xs={12}>
            <Statistic title="Pekerjaan" value={summary.jobs ?? '-'} />
          </Col>
          <Col md={4} xs={12}>
            <Statistic title="Selesai" value={summary.finished ?? '-'} />
          </Col>
          <Col md={4} xs={12}>
            <Statistic title="Masih berjalan" value={summary.open ?? '-'} />
          </Col>
          <Col md={4} xs={12}>
            <Statistic
              title="Batal / ditolak"
              value={summary.canceled ?? '-'}
            />
          </Col>
          <Col md={4} xs={12}>
            <Statistic
              value={summary.avg_rating ?? '-'}
              suffix={summary.avg_rating ? '/ 5' : ''}
              title={`Rating (${summary.review_count ?? 0} review)`}
            />
          </Col>
          <Col md={4} xs={12}>
            <Statistic
              title="Rata-rata sampai selesai"
              value={summary.avg_finish_hours ?? '-'}
              suffix={summary.avg_finish_hours ? 'jam' : ''}
            />
          </Col>
        </Row>
      </Card>
      <Card title="Riwayat pekerjaan">
        <Table
          rowKey="id"
          columns={jobColumns}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          dataSource={body?.jobs || []}
        />
      </Card>
      <Card title="Review pelanggan">
        {!body?.reviews?.length ? (
          <Empty description="Belum ada review pada periode ini." />
        ) : (
          body.reviews.map((review) => (
            <div key={review.id} className="mb-3 pb-3 border-bottom">
              <Rate value={review.rating} disabled allowHalf />{' '}
              <span className="text-muted">
                {review.customer || '-'} ·{' '}
                {bookingLink({
                  id: review.service_id,
                  booking_code: review.booking_code,
                })}{' '}
                · {dateTime(review.created_at)}
              </span>
              {review.review && <div className="mt-1">{review.review}</div>}
            </div>
          ))
        )}
      </Card>
    </LayoutContainer>
  );
};

export default TechnicianProfile;
