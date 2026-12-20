import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import dayjs from 'dayjs';
import { useSearchUser } from 'services/api/user';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import { useOrderJourney, exportOrderJourney } from 'services/api/dashboard';
import {
  Col,
  Row,
  Card,
  Form,
  Alert,
  Empty,
  Button,
  Select,
  message,
  DatePicker,
} from 'antd';

import './journey.css';

const statusOptions = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'accepted', label: 'Diterima' },
  { value: 'on_going', label: 'Outstanding' },
  { value: 'on_process', label: 'Proses perbaikan' },
  { value: 'waiting_approval', label: 'Persetujuan pelanggan' },
  { value: 'finish', label: 'Selesai' },
  { label: 'Ditolak', value: 'rejected' },
  { label: 'Batal', value: 'cancel' },
];
const serviceTypes = { SERVICES: 'Servis', NEW_INSTALL: 'Install baru' };
const shortTime = (value) => (value ? dayjs(value).format('DD/MM HH:mm') : '');

const Step = ({ step }) => (
  <div className={`journey-step ${step.state}`}>
    <b>{step.label}</b>
    {step.by && <div>{step.by}</div>}
    {step.at && <div>{shortTime(step.at)}</div>}
    {step.note && (
      <div>{step.state === 'stop' ? `“${step.note}”` : step.note}</div>
    )}
  </div>
);

const OrderJourney = () => {
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [initialPeriod] = useState(() => [dayjs().startOf('month'), dayjs()]);
  const userType = useSelector((state) => state.auth.user?.type);
  const range = Form.useWatch('period', form) || initialPeriod;
  const branchIds = Form.useWatch('branch_ids', form);
  const technicianId = Form.useWatch('technician_id', form);
  const serviceType = Form.useWatch('service_type', form);
  const status = Form.useWatch('status', form);
  const params = {
    status: status || undefined,
    service_type: serviceType || undefined,
    technician_id: technicianId || undefined,
    date_to: range?.[1]?.format('YYYY-MM-DD'),
    date_from: range?.[0]?.format('YYYY-MM-DD'),
    branch_ids: branchIds?.length ? branchIds : undefined,
  };
  const { data, isError, isFetching } = useOrderJourney(params);
  const report = data?.data_body;
  const { data: technicians } = useSearchUser({
    params: { type: 'TECH', keyword: search || undefined },
  });
  // Booking detail page (opens for Admin and Super Admin).
  const detailPath = 'admin-cs/booking';

  const download = async () => {
    setDownloading(true);
    try {
      const blob = await exportOrderJourney(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'perjalanan-pesanan.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Gagal mengunduh laporan perjalanan pesanan.');
    } finally {
      setDownloading(false);
    }
  };

  if (!['ADMIN', 'SUPER_ADMIN'].includes(userType)) {
    return (
      <LayoutContainer>
        <Alert
          type="warning"
          message="Laporan ini hanya untuk Admin dan Super Admin."
          showIcon
        />
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer>
      <Card
        extra={
          <Link to={`${APP_PREFIX_PATH}/dashboard`}>
            <Button>Kembali ke Dashboard</Button>
          </Link>
        }
        title="Laporan Perjalanan Pesanan"
      >
        <p className="mb-0">
          Riwayat setiap pesanan dari masuk sampai selesai: siapa yang
          mengerjakan dan jam berapa.
          {userType !== 'SUPER_ADMIN' && ' Hanya cabang Anda yang ditampilkan.'}
        </p>
      </Card>
      <Card>
        <Form
          form={form}
          layout="vertical"
          initialValues={{ period: initialPeriod }}
        >
          <Row gutter={16}>
            <Col md={8} xs={24}>
              <Form.Item
                name="period"
                label="Periode"
                rules={[{ required: true }]}
              >
                <DatePicker.RangePicker
                  disabledDate={(date) =>
                    date && date.isAfter(dayjs().endOf('day'))
                  }
                  className="w-100"
                  allowClear={false}
                />
              </Form.Item>
            </Col>
            <Col md={8} xs={24}>
              <Form.Item label="Cabang" name="branch_ids">
                <SelectBranch
                  mode="multiple"
                  placeholder="Semua cabang"
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col md={8} xs={24}>
              <Form.Item label="Teknisi" name="technician_id">
                <Select
                  options={(technicians?.data_body?.users || []).map((u) => ({
                    label: u.name,
                    value: u.technician?.user_id || u.id,
                  }))}
                  filterOption={false}
                  onSearch={setSearch}
                  placeholder="Semua teknisi"
                  allowClear
                  showSearch
                />
              </Form.Item>
            </Col>
            <Col md={8} xs={24}>
              <Form.Item label="Layanan" name="service_type">
                <Select
                  options={[
                    { label: 'Servis', value: 'SERVICES' },
                    { value: 'NEW_INSTALL', label: 'Install Baru' },
                  ]}
                  placeholder="Semua layanan"
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col md={8} xs={24}>
              <Form.Item name="status" label="Status">
                <Select
                  options={statusOptions}
                  placeholder="Semua status"
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <Button
          type="primary"
          className="mr-3"
          onClick={download}
          disabled={!report}
          loading={downloading}
        >
          Export Excel
        </Button>
        <span className="journey-legend">
          <span className="journey-step done" />
          Selesai
        </span>
        <span className="journey-legend">
          <span className="journey-step now" />
          Sedang berjalan
        </span>
        <span className="journey-legend">
          <span className="journey-step wait" />
          Belum
        </span>
        <span className="journey-legend">
          <span className="journey-step stop" />
          Dibatalkan / ditolak
        </span>
      </Card>
      {isError && (
        <Alert
          type="error"
          message="Gagal memuat laporan. Persempit periode atau cabang, lalu coba lagi."
          showIcon
        />
      )}
      {report && !report.branches?.length && (
        <Card>
          <Empty description="Tidak ada pesanan pada filter ini." />
        </Card>
      )}
      {(report?.branches || []).map((branch) => (
        <Card
          title={
            <span>
              {branch.name}{' '}
              <small className="text-muted">· {branch.count} pesanan</small>
            </span>
          }
          key={branch.name}
          loading={isFetching && !report}
        >
          {branch.orders.map((order) => (
            <div key={order.id} className="journey-row">
              <div className="journey-order">
                <Link to={`${APP_PREFIX_PATH}/${detailPath}/${order.id}`}>
                  {order.booking_code}
                </Link>
                <span>
                  {dayjs(order.created_at).format('DD/MM/YYYY')} ·{' '}
                  {serviceTypes[order.service_type] || '-'}
                </span>
                <span>{order.customer || '-'}</span>
                <span>
                  {[
                    order.machine,
                    order.serial_number && `SN ${order.serial_number}`,
                  ]
                    .filter(Boolean)
                    .join(' · ') || '-'}
                </span>
              </div>
              <div className="journey-chain">
                {order.steps.map((step, index) => (
                  <React.Fragment key={step.key}>
                    {index > 0 && (
                      <span aria-hidden="true" className="journey-arrow">
                        →
                      </span>
                    )}
                    <Step step={step} />
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </Card>
      ))}
    </LayoutContainer>
  );
};

export default OrderJourney;
