import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';

import dayjs from 'dayjs';
import { useSearchUser } from 'services/api/user';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import ServiceExportButton from 'components/shared-components/ServiceExportButton';
import TechnicianStatusCard from 'components/shared-components/TechnicianStatusCard';
import {
  usePerformanceReport,
  exportPerformanceReport,
} from 'services/api/dashboard';
import {
  Col,
  Row,
  Card,
  Form,
  Tabs,
  Alert,
  Table,
  Empty,
  Button,
  Select,
  message,
  Statistic,
  DatePicker,
} from 'antd';

import OperationsMap from './OperationsMap';
import StorageUsageCard from './StorageUsageCard';
import TechnicianLocations from './TechnicianLocations';
import ReportOverviewCharts from './ReportOverviewCharts';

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
const percent = (value) => (value == null ? '-' : `${value}%`);
const dateTime = (value) =>
  value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-';

const ExecutiveDashboard = ({ section = 'summary' }) => {
  const [form] = Form.useForm();
  const [page, setPage] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const [search, setSearch] = useState('');
  const [initialPeriod] = useState(() => [dayjs().startOf('month'), dayjs()]);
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
  const { data, isError, isFetching } = usePerformanceReport(params);
  const report = data?.data_body;
  const statusLabels = [
    'Menunggu',
    'Sedang berjalan',
    'Selesai',
    'Batal / ditolak',
    'Tidak diketahui',
  ];
  const statusSeries = [
    'pending',
    'processing',
    'finished',
    'cancelled',
    'unknown',
  ].map((key) => report?.status_counts?.[key] ?? 0);
  const rateBranches = (report?.branches || []).filter(
    (branch) => branch.completion_rate != null
  );
  const technicianChart = [...(report?.technicians || [])]
    .filter(
      (technician) =>
        technician.completed_in_period || technician.active_at_cutoff
    )
    .sort(
      (a, b) =>
        b.completed_in_period +
        b.active_at_cutoff -
        (a.completed_in_period + a.active_at_cutoff)
    )
    .slice(0, 10);
  const { data: technicians } = useSearchUser({
    params: { type: 'TECH', keyword: search || undefined },
  });
  const detailParams = {
    page,
    size: 10,
    sort: 'branch_time',
    status: params.status,
    branch_ids: params.branch_ids,
    to_created_date: params.date_to,
    service_type: params.service_type,
    from_created_date: params.date_from,
    user_technician_id: params.technician_id,
  };
  const { data: detail, isFetching: loadingDetail } = useGetBooking({
    params: detailParams,
  });
  const workOrders = detail?.data_body?.services_paginated;
  const download = async () => {
    setDownloading(true);
    try {
      const blob = await exportPerformanceReport(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'laporan-performa.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Gagal mengunduh laporan performa.');
    } finally {
      setDownloading(false);
    }
  };
  const branchColumns = [
    { dataIndex: 'name', title: 'Cabang penanggung jawab saat ini' },
    { title: 'Order masuk', dataIndex: 'incoming' },
    { dataIndex: 'completed', title: 'Selesai dari order masuk' },
    { render: percent, title: 'Completion rate', dataIndex: 'completion_rate' },
    { title: 'Backlog', dataIndex: 'backlog' },
    { dataIndex: 'unknown', title: 'Status historis tidak diketahui' },
  ];
  const technicianColumns = [
    { dataIndex: 'name', title: 'Teknisi yang ditugaskan saat ini' },
    { dataIndex: 'assigned_in_cohort', title: 'Order masuk yang ditugaskan' },
    { title: 'Selesai dalam periode', dataIndex: 'completed_in_period' },
    { title: 'Aktif pada cutoff', dataIndex: 'active_at_cutoff' },
    {
      render: (value) => value ?? '-',
      dataIndex: 'avg_resolution_hours',
      title: 'Rata-rata order ke selesai (jam)',
    },
  ];
  const visitColumns = [
    { title: 'No. WO', dataIndex: 'booking_code' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { dataIndex: 'technician', title: 'Teknisi saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { title: 'Jadwal', render: dateTime, dataIndex: 'schedule' },
    { title: 'Tiba', render: dateTime, dataIndex: 'arrival' },
    { title: 'Status kunjungan', dataIndex: 'visit_status' },
    {
      render: dateTime,
      title: 'Selesai perbaikan',
      dataIndex: 'repair_finished',
    },
    {
      title: 'GPS terbaru jika sebelum cutoff',
      render: (_, row) =>
        row.latitude != null && row.longitude != null
          ? `${row.latitude}, ${row.longitude} (${dateTime(row.location_recorded_at)})`
          : '-',
    },
  ];
  const technicianOrderColumns = [
    { title: 'No. WO', dataIndex: 'booking_code' },
    { dataIndex: 'technician', title: 'Teknisi saat ini' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { render: dateTime, title: 'Order dibuat', dataIndex: 'created_at' },
    { dataIndex: 'status', title: 'Status pada cutoff' },
    { render: dateTime, dataIndex: 'finish', title: 'Selesai perbaikan' },
    {
      render: (v) => v ?? '-',
      dataIndex: 'resolution_hours',
      title: 'Order ke selesai (jam)',
    },
  ];
  const machineColumns = [
    { title: 'Mesin', dataIndex: 'name' },
    { title: 'Nomor seri', dataIndex: 'serial', render: (v) => v || '-' },
    { title: 'Pelanggan', dataIndex: 'customer', render: (v) => v || '-' },
    { title: 'Order periode', dataIndex: 'service_count' },
    {
      render: dateTime,
      dataIndex: 'last_service_at',
      title: 'Order terakhir periode',
    },
    {
      dataIndex: 'problem',
      render: (v) => v || '-',
      title: 'Keluhan terakhir',
    },
    {
      dataIndex: 'action',
      render: (v) => v || '-',
      title: 'Deskripsi service',
    },
    { dataIndex: 'repeat_candidates', title: 'Kandidat ulang 30 hari' },
  ];
  const machineHistoryColumns = [
    { title: 'No. WO', dataIndex: 'booking_code' },
    { title: 'Dibuat', render: dateTime, dataIndex: 'created_at' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { dataIndex: 'technician', title: 'Teknisi saat ini' },
    { title: 'Keluhan', dataIndex: 'problem', render: (v) => v || '-' },
    {
      dataIndex: 'action',
      render: (v) => v || '-',
      title: 'Deskripsi service',
    },
    { dataIndex: 'status', title: 'Status pada cutoff' },
    {
      title: 'Kandidat ulang',
      dataIndex: 'repeat_candidate',
      render: (v) => (v ? 'Ya' : 'Tidak'),
    },
  ];
  const detailColumns = [
    {
      title: 'No. WO',
      dataIndex: 'booking_code',
      render: (value, row) => (
        <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${row.id}`}>
          {value}
        </Link>
      ),
    },
    { title: 'Dibuat', render: dateTime, dataIndex: 'created_at' },
    { title: 'Pelanggan', dataIndex: ['customer', 'name'] },
    {
      title: 'Cabang saat ini',
      dataIndex: ['branch', 'name'],
      render: (value) => value || 'Belum diketahui',
    },
    { title: 'Teknisi saat ini', dataIndex: ['technician', 'name'] },
    { title: 'Status saat ini', dataIndex: 'status_label' },
  ];
  return (
    <LayoutContainer>
      <Card
        title={
          section === 'summary' ? 'Dashboard HO' : 'Filter laporan performa'
        }
      >
        <Form
          form={form}
          layout="vertical"
          onValuesChange={() => setPage(1)}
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
                    value: u.technician?.user_id,
                  }))}
                  filterOption={false}
                  onSearch={setSearch}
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
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col md={8} xs={24}>
              <Form.Item name="status" label="Status">
                <Select options={statusOptions} allowClear />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <Button
          type="primary"
          disabled={!report}
          onClick={download}
          loading={downloading}
        >
          Export Performa Excel
        </Button>
      </Card>
      {isError && (
        <Alert
          type="error"
          message="Gagal memuat laporan performa. Periksa backend dan coba lagi."
          showIcon
        />
      )}
      {section === 'summary' && (
        <>
          <Card loading={isFetching}>
            <p>
              Cutoff: {dateTime(report?.cutoff)}. Order masuk berdasarkan
              tanggal dibuat; selesai berarti disetujui pelanggan pada atau
              sebelum cutoff.
            </p>
            <Row gutter={[16, 16]}>
              <Col md={6} xs={12}>
                <Statistic
                  title="Order masuk"
                  value={report?.summary?.incoming ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Selesai dari order masuk"
                  value={report?.summary?.completed_cohort ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Completion rate"
                  value={percent(report?.summary?.completion_rate)}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Backlog pada cutoff"
                  value={report?.summary?.backlog ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Belum ditangani (order periode)"
                  value={report?.status_counts?.pending ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Sedang berjalan (order periode)"
                  value={report?.status_counts?.processing ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Rata-rata order ke selesai (jam)"
                  value={report?.summary?.avg_resolution_hours ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Pelanggan unik"
                  value={report?.summary?.customers ?? '-'}
                />
              </Col>
              <Col md={6} xs={12}>
                <Statistic
                  title="Rata-rata order ke diterima admin (jam)"
                  value={report?.summary?.avg_response_hours ?? '-'}
                />
              </Col>
            </Row>
            <Alert
              type="info"
              className="mt-3"
              message="Pengaturan dan laporan SLA tersedia melalui menu Laporan → Status & SLA"
              description="Target awal dapat disesuaikan berdasarkan kebijakan masing-masing cabang."
              showIcon
            />
            <Alert
              type="warning"
              className="mt-3"
              message={`Status historis tidak diketahui: ${report?.summary?.unknown_status ?? '-'} work order`}
              description="Backlog memakai status terakhir yang tercatat sampai cutoff dan tidak memasukkan work order tanpa riwayat status. Completion rate tidak ditampilkan jika status order periode tidak diketahui. Cabang serta penugasan teknisi mengikuti data saat ini; riwayat pemindahan atau penugasan lama belum sepenuhnya tersedia."
              showIcon
            />
          </Card>
          <Row className="mb-3" gutter={[16, 16]}>
            <Col lg={12} xs={24}>
              <Card loading={isFetching} title="Status order dalam periode">
                <p>
                  Status setiap order pada cutoff, termasuk yang belum
                  diketahui.
                </p>
                {!isError && statusSeries.some((value) => value > 0) ? (
                  <ReactApexChart
                    options={{
                      labels: statusLabels,
                      dataLabels: { enabled: true },
                      legend: { position: 'bottom' },
                      chart: { toolbar: { show: false } },
                      colors: [
                        '#f6ad55',
                        '#4299e1',
                        '#38a169',
                        '#e53e3e',
                        '#a0aec0',
                      ],
                    }}
                    type="donut"
                    height={300}
                    series={statusSeries}
                  />
                ) : (
                  <Empty
                    description={
                      isError
                        ? 'Grafik tidak dapat dimuat'
                        : 'Tidak ada order pada periode ini'
                    }
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                )}
              </Card>
            </Col>
            <Col lg={12} xs={24}>
              <Card loading={isFetching} title="Completion rate per cabang">
                <p>
                  Persentase order masuk periode yang selesai sampai cutoff.
                </p>
                {!isError && rateBranches.length ? (
                  <ReactApexChart
                    series={[
                      {
                        name: 'Completion rate',
                        data: rateBranches.map(
                          (branch) => branch.completion_rate
                        ),
                      },
                    ]}
                    options={{
                      colors: ['#3182ce'],
                      chart: { toolbar: { show: false } },
                      dataLabels: { formatter: (value) => `${value}%` },
                      plotOptions: {
                        bar: { borderRadius: 3, horizontal: true },
                      },
                      xaxis: {
                        min: 0,
                        max: 100,
                        labels: { formatter: (value) => `${value}%` },
                        categories: rateBranches.map((branch) => branch.name),
                      },
                    }}
                    type="bar"
                    height={Math.max(300, rateBranches.length * 38)}
                  />
                ) : (
                  <Empty
                    description={
                      isError
                        ? 'Grafik tidak dapat dimuat'
                        : 'Belum ada persentase yang dapat dihitung'
                    }
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                )}
                <small>
                  Cabang tanpa order atau dengan status historis yang belum
                  lengkap tidak ditampilkan.
                </small>
              </Card>
            </Col>
          </Row>
          <ReportOverviewCharts
            params={params}
            performance={report}
            performanceError={isError}
            performanceLoading={isFetching}
            hasExtraFilters={!!(technicianId || serviceType || status)}
          />
        </>
      )}
      {['visits', 'branches', 'machines', 'technicians'].includes(section) && (
        <Card title="Laporan performa">
          <Alert
            type="info"
            className="mb-3"
            message="Data cabang dan penugasan teknisi mengikuti kondisi saat ini."
            showIcon
          />
          <Tabs
            items={[
              {
                key: 'branches',
                label: 'Kinerja cabang',
                children: (
                  <>
                    <ReactApexChart
                      options={{
                        yaxis: { decimalsInFloat: 0 },
                        chart: { toolbar: { show: false } },
                        xaxis: {
                          categories: (report?.branches || []).map(
                            (branch) => branch.name
                          ),
                        },
                      }}
                      series={[
                        {
                          name: 'Order masuk',
                          data: (report?.branches || []).map(
                            (branch) => branch.incoming
                          ),
                        },
                        {
                          name: 'Selesai dari order masuk',
                          data: (report?.branches || []).map(
                            (branch) => branch.completed
                          ),
                        },
                        {
                          name: 'Backlog pada cutoff',
                          data: (report?.branches || []).map(
                            (branch) => branch.backlog
                          ),
                        },
                      ]}
                      type="bar"
                      height={320}
                    />
                    <Table
                      rowKey="id"
                      pagination={false}
                      columns={branchColumns}
                      scroll={{ x: 'max-content' }}
                      dataSource={report?.branches || []}
                    />
                  </>
                ),
              },
              {
                key: 'technicians',
                label: 'Produktivitas teknisi',
                children: (
                  <>
                    <p>
                      Menampilkan maksimal 10 teknisi berdasarkan total
                      pekerjaan selesai dalam periode dan aktif pada cutoff.
                      Penugasan mengikuti teknisi saat ini.
                    </p>
                    {technicianChart.length ? (
                      <ReactApexChart
                        options={{
                          colors: ['#38a169', '#4299e1'],
                          legend: { position: 'bottom' },
                          chart: { toolbar: { show: false } },
                          plotOptions: { bar: { horizontal: true } },
                          xaxis: {
                            decimalsInFloat: 0,
                            categories: technicianChart.map(
                              (technician) => technician.name
                            ),
                          },
                        }}
                        series={[
                          {
                            name: 'Selesai dalam periode',
                            data: technicianChart.map(
                              (technician) => technician.completed_in_period
                            ),
                          },
                          {
                            name: 'Aktif pada cutoff',
                            data: technicianChart.map(
                              (technician) => technician.active_at_cutoff
                            ),
                          },
                        ]}
                        type="bar"
                        height={Math.max(280, technicianChart.length * 45)}
                      />
                    ) : (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description="Tidak ada pekerjaan teknisi untuk ditampilkan"
                      />
                    )}
                    <Table
                      rowKey="id"
                      columns={technicianColumns}
                      pagination={{ pageSize: 10 }}
                      scroll={{ x: 'max-content' }}
                      dataSource={report?.technicians || []}
                    />
                    <h4 className="mt-4">Rincian pekerjaan teknisi</h4>
                    <p>
                      Teknisi dan cabang menggunakan penugasan saat ini. Memuat
                      order dalam periode, yang selesai dalam periode, dan yang
                      masih terbuka pada cutoff.
                    </p>
                    <Table
                      rowKey="id"
                      pagination={{ pageSize: 10 }}
                      scroll={{ x: 'max-content' }}
                      columns={technicianOrderColumns}
                      dataSource={report?.technician_orders || []}
                    />
                  </>
                ),
              },
              {
                key: 'visits',
                label: `Kunjungan (${report?.visit_count ?? 0})`,
                children: (
                  <>
                    <Alert
                      type="info"
                      className="mb-3"
                      message="Jadwal atau waktu tiba dalam periode. Belum ada check-in berarti waktu tiba belum tercatat."
                      showIcon
                    />
                    <Table
                      rowKey="id"
                      columns={visitColumns}
                      pagination={{ pageSize: 10 }}
                      scroll={{ x: 'max-content' }}
                      dataSource={report?.visits || []}
                    />
                  </>
                ),
              },
              {
                key: 'machines',
                label: `Riwayat mesin (${report?.machines?.length ?? 0})`,
                children: (
                  <>
                    <Alert
                      type="info"
                      className="mb-3"
                      message="Jumlah berdasarkan order dibuat dalam periode. Kandidat service ulang 30 hari belum tentu klaim garansi. Filter cabang dan teknisi memakai penugasan saat ini."
                      showIcon
                    />
                    <Table
                      expandable={{
                        rowExpandable: (machine) => machine.history?.length > 0,
                        expandedRowRender: (machine) => (
                          <Table
                            rowKey="id"
                            pagination={false}
                            dataSource={machine.history}
                            scroll={{ x: 'max-content' }}
                            columns={machineHistoryColumns}
                          />
                        ),
                      }}
                      rowKey="id"
                      columns={machineColumns}
                      pagination={{ pageSize: 10 }}
                      scroll={{ x: 'max-content' }}
                      dataSource={report?.machines || []}
                    />
                  </>
                ),
              },
            ].filter((item) => item.key === section)}
            key={section}
          />
        </Card>
      )}
      {section === 'activity' && (
        <Card title="Detail order masuk sesuai filter">
          <div className="mb-3">
            <ServiceExportButton params={detailParams} />
          </div>
          <Table
            pagination={{
              pageSize: 10,
              current: page,
              onChange: setPage,
              total: workOrders?.total || 0,
            }}
            rowKey="id"
            loading={loadingDetail}
            columns={detailColumns}
            scroll={{ x: 'max-content' }}
            dataSource={workOrders?.data || []}
          />
        </Card>
      )}
      {section === 'visits' && (
        <>
          <p>
            Lokasi teknisi adalah data langsung; hanya filter satu cabang yang
            diterapkan pada tabel lokasi.
          </p>
          <TechnicianLocations
            branchId={branchIds?.length === 1 ? branchIds[0] : undefined}
          />
        </>
      )}
      {section === 'summary' && (
        <OperationsMap
          branchId={branchIds?.length === 1 ? branchIds[0] : undefined}
        />
      )}
      {section === 'summary' && <TechnicianStatusCard className="mt-3" />}
      {section === 'summary' && <StorageUsageCard />}
    </LayoutContainer>
  );
};

export default ExecutiveDashboard;
