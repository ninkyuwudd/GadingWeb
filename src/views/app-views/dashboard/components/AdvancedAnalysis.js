import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';

import dayjs from 'dayjs';
import { useSearchUser } from 'services/api/user';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import {
  useAdvancedReport,
  exportAdvancedReport,
} from 'services/api/dashboard';
import {
  Col,
  Row,
  Card,
  Form,
  Tabs,
  Alert,
  Empty,
  Table,
  Button,
  Select,
  message,
  Statistic,
  DatePicker,
} from 'antd';

import QualityWorkflows from './QualityWorkflows';

const displayDate = (value) =>
  value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-';

const AdvancedAnalysis = ({ section }) => {
  const [form] = Form.useForm();
  const [initialPeriod] = useState(() => [dayjs().startOf('month'), dayjs()]);
  const [downloading, setDownloading] = useState(false);
  const [technicianSearch, setTechnicianSearch] = useState('');
  const period = Form.useWatch('period', form) || initialPeriod;
  const branches = Form.useWatch('branch_ids', form);
  const repeatDays = Form.useWatch('repeat_days', form) || 30;
  const inactiveDays = Form.useWatch('inactive_days', form) || 90;
  const reviewTechnician = Form.useWatch('review_technician_id', form);
  const reviewRating = Form.useWatch('review_rating', form);
  const { data: technicianData } = useSearchUser({
    params: { type: 'TECH', keyword: technicianSearch || undefined },
  });
  const params = {
    repeat_days: repeatDays,
    inactive_days: inactiveDays,
    review_rating: reviewRating || undefined,
    date_to: period?.[1]?.format('YYYY-MM-DD'),
    date_from: period?.[0]?.format('YYYY-MM-DD'),
    review_technician_id: reviewTechnician || undefined,
    branch_ids: branches?.length ? branches : undefined,
  };
  const { data, isError, isFetching } = useAdvancedReport(params);
  const report = data?.data_body;
  const download = async () => {
    setDownloading(true);
    try {
      const blob = await exportAdvancedReport(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'analisis-lanjutan.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Gagal mengunduh analisis lanjutan.');
    } finally {
      setDownloading(false);
    }
  };
  const topColumns = [
    {
      dataIndex: 'name',
      title: 'Pelanggan',
      render: (name, row) => (
        <Link to={`${APP_PREFIX_PATH}/customer/${row.customer_id}`}>
          {name}
        </Link>
      ),
    },
    { dataIndex: 'orders', title: 'Jumlah order dalam periode' },
    {
      render: displayDate,
      dataIndex: 'last_order',
      title: 'Order terakhir dalam periode',
    },
  ];
  const inactiveColumns = [
    {
      dataIndex: 'name',
      title: 'Pelanggan',
      render: (name, row) => (
        <Link to={`${APP_PREFIX_PATH}/customer/${row.customer_id}`}>
          {name}
        </Link>
      ),
    },
    {
      render: displayDate,
      dataIndex: 'last_order',
      title: 'Order terakhir seluruh cabang',
    },
    { title: 'Hari sejak order', dataIndex: 'days_since_order' },
  ];
  const repeatColumns = [
    {
      title: 'Order baru',
      dataIndex: 'booking_code',
      render: (code, row) => (
        <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${row.id}`}>{code}</Link>
      ),
    },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Mesin', dataIndex: 'machine' },
    { title: 'Serial', dataIndex: 'serial' },
    { title: 'Order sebelumnya', dataIndex: 'previous_booking' },
    {
      render: displayDate,
      title: 'Selesai sebelumnya',
      dataIndex: 'previous_finished_at',
    },
    {
      render: displayDate,
      dataIndex: 'ordered_at',
      title: 'Order baru dibuat',
    },
    { title: 'Jeda (hari)', dataIndex: 'gap_days' },
  ];
  const reviewColumns = [
    { render: displayDate, title: 'Tanggal review', dataIndex: 'reviewed_at' },
    { title: 'Booking', dataIndex: 'booking_code' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { dataIndex: 'technician', title: 'Teknisi saat ini' },
    {
      title: 'Rating',
      dataIndex: 'rating',
      render: (value) =>
        value == null
          ? 'Tidak valid / tidak diisi'
          : `${value}/5${value <= 2 ? ' · Perlu ditinjau' : ''}`,
    },
    { title: 'Ulasan', dataIndex: 'review', render: (value) => value || '-' },
  ];

  return (
    <Card
      title={
        {
          customers: 'Analisis pelanggan',
          satisfaction: 'Analisis kepuasan pelanggan',
          repeat: 'Analisis service ulang dan garansi',
        }[section] || 'Analisis lanjutan pelanggan dan kualitas layanan'
      }
    >
      <Form
        initialValues={{
          repeat_days: 30,
          inactive_days: 90,
          period: initialPeriod,
        }}
        form={form}
        layout="vertical"
      >
        <Row gutter={16}>
          <Col md={6} xs={24}>
            <Form.Item name="period" label="Periode analisis">
              <DatePicker.RangePicker
                disabledDate={(date) =>
                  date && date.isAfter(dayjs().endOf('day'))
                }
                className="w-100"
                allowClear={false}
              />
            </Form.Item>
          </Col>
          <Col md={6} xs={24}>
            <Form.Item
              name="branch_ids"
              label="Cabang penanggung jawab saat ini"
            >
              <SelectBranch
                mode="multiple"
                placeholder="Semua cabang"
                allowClear
              />
            </Form.Item>
          </Col>
          <Col md={6} xs={24}>
            <Form.Item name="repeat_days" label="Jarak kandidat service ulang">
              <Select
                options={[
                  { value: 30, label: '30 hari' },
                  { value: 60, label: '60 hari' },
                  { value: 90, label: '90 hari' },
                  { value: 180, label: '180 hari' },
                  { value: 365, label: '365 hari' },
                  { value: 3650, label: '10 tahun' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col md={6} xs={24}>
            <Form.Item
              name="inactive_days"
              label="Pelanggan tidak aktif setelah"
            >
              <Select
                options={[
                  { value: 90, label: '90 hari' },
                  { value: 180, label: '180 hari' },
                  { value: 365, label: '365 hari' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col md={8} xs={24}>
            <Form.Item
              name="review_technician_id"
              label="Teknisi untuk filter review"
            >
              <Select
                options={(technicianData?.data_body?.users || []).map((u) => ({
                  value: u.id,
                  label: u.name,
                }))}
                filterOption={false}
                onSearch={setTechnicianSearch}
                showSearch
                allowClear
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24}>
            <Form.Item name="review_rating" label="Rating review">
              <Select
                options={[1, 2, 3, 4, 5].map((value) => ({
                  value,
                  label: `${value} bintang`,
                }))}
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
      <Button
        type="primary"
        onClick={download}
        disabled={!report}
        loading={downloading}
      >
        Export Analisis Excel
      </Button>
      {isError && (
        <Alert
          type="error"
          className="mt-3"
          message="Analisis tidak dapat dimuat. Periksa backend dan coba lagi."
          showIcon
        />
      )}
      <p className="mt-3">
        Cutoff: {displayDate(report?.cutoff)}. Periode pelanggan berdasarkan
        tanggal order dibuat; periode kepuasan berdasarkan tanggal review.
      </p>
      <Row gutter={[16, 16]}>
        <Col lg={4} xs={12}>
          <Statistic
            title="Pelanggan aktif"
            value={report?.customers?.active ?? '-'}
          />
        </Col>
        <Col lg={4} xs={12}>
          <Statistic
            title="Pelanggan baru"
            value={report?.customers?.new ?? '-'}
          />
        </Col>
        <Col lg={4} xs={12}>
          <Statistic
            title="Pelanggan repeat order"
            value={report?.customers?.repeat ?? '-'}
          />
        </Col>
        <Col lg={4} xs={12}>
          <Statistic
            title={`Tidak aktif ≥ ${inactiveDays} hari`}
            value={report?.customers?.inactive_count ?? '-'}
          />
        </Col>
        <Col lg={4} xs={12}>
          <Statistic
            title="Kandidat service ulang"
            value={report?.repeat_service?.candidates ?? '-'}
          />
        </Col>
        <Col lg={4} xs={12}>
          <Statistic
            suffix="/ 5"
            title="Rating rata-rata"
            value={report?.satisfaction?.average ?? '-'}
          />
        </Col>
      </Row>
      <Alert
        type="info"
        className="mt-3"
        message="Arti angka"
        description="Pelanggan aktif memiliki order pada periode dan cabang terpilih; baru berarti order pertamanya di seluruh cabang terjadi dalam periode. Repeat order memiliki order sebelumnya, termasuk pada periode yang sama. Order batal atau ditolak tetap dihitung dalam retensi. Tidak aktif dihitung sejak order terakhir di semua cabang; pelanggan tanpa order tidak termasuk."
        showIcon
      />
      <Alert
        type="warning"
        className="mt-3"
        message="Kandidat service ulang perlu diperiksa"
        description={`Order mesin yang sama dalam ${repeatDays} hari setelah pekerjaan sebelumnya selesai ditandai sebagai kandidat, bukan otomatis kerusakan yang sama atau klaim garansi. Order batal/ditolak dan order dengan status historis tidak diketahui dikeluarkan dari perhitungan kandidat. Status historis tidak diketahui: ${report?.repeat_service?.unknown_status ?? '-'}.`}
        showIcon
      />
      <Tabs
        items={[
          {
            key: 'customers',
            label: 'Retensi pelanggan',
            children: (
              <>
                <h4>Top 20 pelanggan berdasarkan jumlah order periode</h4>
                <Table
                  rowKey="customer_id"
                  columns={topColumns}
                  loading={isFetching}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.customers?.top || []}
                />
                <h4 className="mt-4">Pelanggan tidak aktif</h4>
                <p>
                  Pelanggan yang pernah memiliki order pada cabang terpilih dan
                  tidak memiliki order di cabang mana pun selama ambang yang
                  dipilih.
                </p>
                <Table
                  rowKey="customer_id"
                  loading={isFetching}
                  columns={inactiveColumns}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.customers?.inactive || []}
                />
              </>
            ),
          },
          {
            key: 'repeat',
            label: 'Kandidat service ulang',
            children: (
              <>
                <p>
                  {report?.repeat_service?.candidates ?? '-'} kandidat dari{' '}
                  {report?.repeat_service?.eligible_orders ?? '-'} order dengan
                  mesin dan status yang dapat dievaluasi (
                  {report?.repeat_service?.candidate_rate == null
                    ? '-'
                    : `${report.repeat_service.candidate_rate}%`}
                  ).
                </p>
                <Table
                  rowKey="id"
                  loading={isFetching}
                  columns={repeatColumns}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.repeat_service?.items || []}
                />
              </>
            ),
          },
          {
            key: 'satisfaction',
            label: 'Kepuasan pelanggan',
            children: (
              <>
                <p>
                  {report?.satisfaction?.valid_ratings ?? '-'} rating valid dari{' '}
                  {report?.satisfaction?.review_count ?? '-'} review. Rating
                  kosong atau di luar 1–5 tidak masuk rata-rata; rating pecahan
                  yang valid tidak dimasukkan ke batang bilangan bulat.
                </p>
                {report?.satisfaction?.valid_ratings ? (
                  <ReactApexChart
                    series={[
                      {
                        name: 'Jumlah rating',
                        data: report.satisfaction.distribution.map(
                          (item) => item.count
                        ),
                      },
                    ]}
                    options={{
                      colors: ['#3182ce'],
                      yaxis: { decimalsInFloat: 0 },
                      chart: { toolbar: { show: false } },
                      xaxis: {
                        categories: [
                          '1 bintang',
                          '2 bintang',
                          '3 bintang',
                          '4 bintang',
                          '5 bintang',
                        ],
                      },
                    }}
                    type="bar"
                    height={280}
                  />
                ) : (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Belum ada rating valid pada periode ini"
                  />
                )}
                {!!report?.satisfaction?.fractional_ratings && (
                  <p>
                    Rating pecahan: {report.satisfaction.fractional_ratings}.
                  </p>
                )}
                <h4>Rating per cabang saat ini</h4>
                <Table
                  columns={[
                    { title: 'Cabang', dataIndex: 'name' },
                    { dataIndex: 'count', title: 'Jumlah rating' },
                    { title: 'Rata-rata', dataIndex: 'average' },
                  ]}
                  rowKey="id"
                  pagination={{ pageSize: 5 }}
                  dataSource={report?.satisfaction?.by_branch || []}
                />
                <h4 className="mt-3">Rating per teknisi saat ini</h4>
                <Table
                  columns={[
                    { title: 'Teknisi', dataIndex: 'name' },
                    { dataIndex: 'count', title: 'Jumlah rating' },
                    { title: 'Rata-rata', dataIndex: 'average' },
                  ]}
                  rowKey="id"
                  pagination={{ pageSize: 5 }}
                  dataSource={report?.satisfaction?.by_technician || []}
                />
                <h4 className="mt-3">Rincian review</h4>
                <Table
                  rowKey="id"
                  loading={isFetching}
                  columns={reviewColumns}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.satisfaction?.items || []}
                />
              </>
            ),
          },
        ].filter((item) => !section || item.key === section)}
        className="mt-3"
        key={section || 'all'}
      />
      {(!section || ['repeat', 'satisfaction'].includes(section)) && (
        <QualityWorkflows
          section={
            section === 'satisfaction'
              ? 'complaints'
              : section === 'repeat'
                ? 'claims'
                : undefined
          }
          params={params}
          reviews={report?.satisfaction?.items || []}
          candidates={report?.repeat_service?.items || []}
        />
      )}
    </Card>
  );
};

export default AdvancedAnalysis;
