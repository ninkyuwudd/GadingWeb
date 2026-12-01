import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

import dayjs from 'dayjs';
import { useGetBranch } from 'services/api/branch';
import { useGetBooking } from 'services/api/booking';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import {
  Col,
  Row,
  Tag,
  Card,
  Form,
  Tabs,
  Alert,
  Input,
  Modal,
  Space,
  Table,
  Button,
  Select,
  message,
  Statistic,
  DatePicker,
  InputNumber,
} from 'antd';
import {
  useSlaBilling,
  saveSlaPolicy,
  addSlaHoliday,
  removeSlaHoliday,
  voidBillingEntry,
  exportSlaBilling,
  issueServiceInvoice,
  recordServicePayment,
} from 'services/api/dashboard';

const states = {
  met: 'Memenuhi',
  late: 'Terlambat',
  running: 'Berjalan',
  unknown: 'Data tidak cukup',
  excluded: 'Batal / ditolak',
  paused: 'Menunggu pelanggan',
  not_started: 'Belum diterima',
};
const money = (value) =>
  value == null
    ? '-'
    : new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        style: 'currency',
      }).format(Number(value));
const dateTime = (value) =>
  value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-';

const SlaBilling = ({ section }) => {
  const [filter] = Form.useForm();
  const [form] = Form.useForm();
  const [period] = useState(() => [dayjs().startOf('month'), dayjs()]);
  const [mode, setMode] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const dates = Form.useWatch('period', filter) || period;
  const branchIds = Form.useWatch('branch_ids', filter);
  const params = {
    date_to: dates?.[1]?.format('YYYY-MM-DD'),
    date_from: dates?.[0]?.format('YYYY-MM-DD'),
    branch_ids: branchIds?.length ? branchIds : undefined,
  };
  const { data, isError, refetch, isFetching } = useSlaBilling(params);
  const report = data?.data_body;
  const { data: bookings } = useGetBooking({
    params: { size: 50, booking_code: search || undefined },
  });
  const { data: branches } = useGetBranch({ params: { size: 100 } });
  const branchNames = Object.fromEntries(
    (branches?.data_body?.branches_paginated?.data || []).map((b) => [
      b.id,
      b.name,
    ])
  );
  const slaRows = report?.sla || [];
  const invoices = report?.invoices || [];
  const eligibleBookings = (
    bookings?.data_body?.services_paginated?.data || []
  ).filter((s) => ['finish', 'waiting_approval'].includes(s.status_label));
  const counts = [
    'met',
    'late',
    'running',
    'paused',
    'unknown',
    'excluded',
    'not_started',
  ].map((key) => ({
    key,
    count: slaRows.filter((row) => row.resolution_state === key).length,
  }));
  const branchSummary = Object.values(
    slaRows.reduce((groups, row) => {
      const key = row.branch_id || 'unknown';
      const group = groups[key] || {
        id: key,
        total: 0,
        responseMet: 0,
        responseLate: 0,
        resolutionMet: 0,
        resolutionLate: 0,
        branch: row.branch || 'Belum diketahui',
      };
      group.total += 1;
      if (row.response_state === 'met') group.responseMet += 1;
      if (row.response_state === 'late') group.responseLate += 1;
      if (row.resolution_state === 'met') group.resolutionMet += 1;
      if (row.resolution_state === 'late') group.resolutionLate += 1;
      groups[key] = group;
      return groups;
    }, {})
  );
  const open = (next, row = null) => {
    setSelected(row);
    setMode(next);
    form.resetFields();
    if (next === 'policy')
      form.setFieldsValue({
        work_end: '17:00',
        work_start: '08:00',
        response_minutes: 240,
        timezone: 'Asia/Jakarta',
        resolution_minutes: 1620,
      });
    if (next === 'payment')
      form.setFieldsValue({ paid_at: dayjs(), method: 'transfer' });
  };
  const submit = async () => {
    let values;
    try {
      values = await form.validateFields();
    } catch (_) {
      return;
    }
    setBusy(true);
    try {
      if (mode === 'policy')
        await saveSlaPolicy({ ...values, branch_id: values.branch_id || null });
      if (mode === 'holiday')
        await addSlaHoliday({
          ...values,
          branch_id: values.branch_id || null,
          date: values.date.format('YYYY-MM-DD'),
        });
      if (mode === 'invoice') await issueServiceInvoice(values);
      if (mode === 'payment')
        await recordServicePayment(selected.id, {
          ...values,
          amount: String(values.amount),
          paid_at: values.paid_at.format('YYYY-MM-DD HH:mm:ss'),
        });
      if (mode === 'voidInvoice')
        await voidBillingEntry('invoice', selected.id, values);
      if (mode === 'voidReceipt')
        await voidBillingEntry('receipt', selected.id, values);
      message.success('Data berhasil disimpan');
      setMode(null);
      await refetch();
    } catch (_) {
      message.error(
        'Gagal menyimpan. Periksa status order, nominal, dan rincian data.'
      );
    } finally {
      setBusy(false);
    }
  };
  const download = async () => {
    try {
      const blob = await exportSlaBilling(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sla-tagihan-pembayaran.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (_) {
      message.error('Ekspor gagal');
    }
  };
  const slaColumns = [
    { title: 'Booking', dataIndex: 'booking_code' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { render: dateTime, title: 'Order dibuat', dataIndex: 'created_at' },
    {
      title: 'Respons',
      dataIndex: 'response_state',
      render: (v) => (
        <Tag color={v === 'late' ? 'red' : 'blue'}>{states[v] || v}</Tag>
      ),
    },
    {
      title: 'Respons / target (menit kerja)',
      render: (_, r) =>
        `${r.response_minutes ?? '-'} / ${r.response_target_minutes}`,
    },
    {
      title: 'Penyelesaian',
      dataIndex: 'resolution_state',
      render: (v) => (
        <Tag color={v === 'late' ? 'red' : 'blue'}>{states[v] || v}</Tag>
      ),
    },
    {
      title: 'Penyelesaian / target (menit kerja)',
      render: (_, r) =>
        `${r.resolution_minutes ?? '-'} / ${r.resolution_target_minutes}`,
    },
    { dataIndex: 'paused_minutes', title: 'Jeda pelanggan (menit kerja)' },
    { title: 'Zona waktu', dataIndex: 'timezone' },
  ];
  const paymentColumns = [
    { render: dateTime, dataIndex: 'paid_at', title: 'Tanggal bayar' },
    { render: money, title: 'Nominal', dataIndex: 'amount' },
    { title: 'Metode', dataIndex: 'method' },
    { title: 'Referensi', dataIndex: 'reference' },
    { render: dateTime, title: 'Dibatalkan', dataIndex: 'voided_at' },
    { title: 'Alasan', dataIndex: 'void_reason' },
    {
      title: 'Aksi',
      render: (_, row) =>
        !row.voided_at && (
          <Button size="small" onClick={() => open('voidReceipt', row)} danger>
            Batalkan
          </Button>
        ),
    },
  ];
  const invoiceColumns = [
    { title: 'Booking', dataIndex: 'booking_code' },
    { dataIndex: 'branch', title: 'Cabang saat terbit' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { title: 'Terbit', render: dateTime, dataIndex: 'issued_at' },
    { title: 'Jasa', render: money, dataIndex: 'service_amount' },
    { render: money, title: 'Sparepart', dataIndex: 'parts_amount' },
    { render: money, title: 'Tagihan', dataIndex: 'total' },
    { render: money, dataIndex: 'paid', title: 'Dibayar s.d. cutoff' },
    { title: 'Sisa', render: money, dataIndex: 'remaining' },
    {
      title: 'Status',
      render: (_, row) =>
        row.voided_at
          ? 'Tagihan dibatalkan'
          : row.excluded
            ? 'Order batal / ditolak'
            : 'Aktif',
    },
    {
      title: 'Aksi',
      render: (_, row) =>
        !row.voided_at &&
        !row.excluded && (
          <Space>
            <Button size="small" onClick={() => open('payment', row)}>
              Catat pembayaran
            </Button>
            <Button
              size="small"
              onClick={() => open('voidInvoice', row)}
              danger
            >
              Batalkan tagihan
            </Button>
          </Space>
        ),
    },
  ];
  return (
    <Card
      title={
        section === 'sla'
          ? 'Laporan SLA service'
          : section === 'billing'
            ? 'Laporan tagihan dan pembayaran'
            : 'SLA, tagihan dan pembayaran'
      }
    >
      <Form form={filter} layout="vertical" initialValues={{ period }}>
        <Row gutter={16}>
          <Col xs={24} md={10}>
            <Form.Item name="period" label="Periode">
              <DatePicker.RangePicker
                className="w-100"
                allowClear={false}
                disabledDate={(d) => d && d.isAfter(dayjs(), 'day')}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item label="Cabang" name="branch_ids">
              <SelectBranch mode="multiple" allowClear />
            </Form.Item>
          </Col>
        </Row>
      </Form>
      {isError && (
        <Alert
          type="error"
          message="Laporan tidak dapat dimuat; periksa backend atau persempit filter."
          showIcon
        />
      )}
      <Button className="mb-3" onClick={download}>
        Ekspor SLA dan pembayaran
      </Button>
      <Tabs
        items={[
          {
            key: 'sla',
            label: 'SLA service',
            children: (
              <>
                <Alert
                  type="info"
                  message="Senin–Jumat dan jam kerja sesuai kebijakan; jeda menunggu pelanggan tidak dihitung. Tanggal libur yang didaftarkan berlaku untuk perhitungan ulang. Cabang menggunakan penanggung jawab saat ini; status tanpa riwayat ditandai tidak diketahui."
                  showIcon
                />
                <Space className="mt-3 mb-3" wrap>
                  <Button onClick={() => open('policy')}>
                    Atur target SLA
                  </Button>
                  <Button onClick={() => open('holiday')}>
                    Tambah hari libur
                  </Button>
                </Space>
                <p>
                  Periode berdasarkan tanggal order dibuat. Target baru berlaku
                  untuk order yang dibuat setelah pengaturan disimpan.
                </p>
                {slaRows.length > 0 && (
                  <ReactApexChart
                    series={[
                      { name: 'Order', data: counts.map((r) => r.count) },
                    ]}
                    options={{
                      chart: { toolbar: { show: false } },
                      plotOptions: { bar: { horizontal: true } },
                      xaxis: { categories: counts.map((r) => states[r.key]) },
                    }}
                    type="bar"
                    height={250}
                  />
                )}
                <h4>Perbandingan SLA cabang</h4>
                <p>
                  Memenuhi dan terlambat dihitung dari order yang sudah memenuhi
                  target atau sudah melewati target pada akhir periode; order
                  yang masih berjalan dan data tidak cukup tidak masuk pembagi.
                </p>
                <Table
                  columns={[
                    { dataIndex: 'branch', title: 'Cabang saat ini' },
                    { title: 'Order', dataIndex: 'total' },
                    {
                      title: 'Respons memenuhi / terlambat',
                      render: (_, r) => `${r.responseMet} / ${r.responseLate}`,
                    },
                    {
                      title: 'Kepatuhan respons',
                      render: (_, r) =>
                        r.responseMet + r.responseLate
                          ? `${((100 * r.responseMet) / (r.responseMet + r.responseLate)).toFixed(1)}%`
                          : '-',
                    },
                    {
                      title: 'Penyelesaian memenuhi / terlambat',
                      render: (_, r) =>
                        `${r.resolutionMet} / ${r.resolutionLate}`,
                    },
                    {
                      title: 'Kepatuhan penyelesaian',
                      render: (_, r) =>
                        r.resolutionMet + r.resolutionLate
                          ? `${((100 * r.resolutionMet) / (r.resolutionMet + r.resolutionLate)).toFixed(1)}%`
                          : '-',
                    },
                  ]}
                  rowKey="id"
                  size="small"
                  dataSource={branchSummary}
                  pagination={{ pageSize: 10 }}
                />
                <Table
                  rowKey="id"
                  loading={isFetching}
                  columns={slaColumns}
                  dataSource={slaRows}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                />
                <h4>Kebijakan SLA</h4>
                <Table
                  columns={[
                    {
                      title: 'Cabang',
                      render: (_, r) =>
                        r.branch_id
                          ? branchNames[r.branch_id] || r.branch_id
                          : 'Semua cabang',
                    },
                    { title: 'Zona waktu', dataIndex: 'timezone' },
                    {
                      title: 'Jam kerja',
                      render: (_, r) => `${r.work_start}–${r.work_end}`,
                    },
                    { title: 'Respons (menit)', dataIndex: 'response_minutes' },
                    {
                      title: 'Penyelesaian (menit)',
                      dataIndex: 'resolution_minutes',
                    },
                    {
                      render: dateTime,
                      title: 'Berlaku sejak',
                      dataIndex: 'effective_from',
                    },
                  ]}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 5 }}
                  dataSource={report?.policies || []}
                />
                <h4 className="mt-3">Hari libur</h4>
                <Table
                  columns={[
                    { title: 'Tanggal', dataIndex: 'date' },
                    { title: 'Nama', dataIndex: 'name' },
                    {
                      title: 'Cabang',
                      render: (_, r) =>
                        r.branch_id
                          ? branchNames[r.branch_id] || r.branch_id
                          : 'Semua cabang',
                    },
                    {
                      title: 'Aksi',
                      render: (_, r) => (
                        <Button
                          onClick={() =>
                            Modal.confirm({
                              title: 'Hapus hari libur?',
                              onOk: async () => {
                                await removeSlaHoliday(r.id);
                                await refetch();
                              },
                            })
                          }
                          size="small"
                          danger
                        >
                          Hapus
                        </Button>
                      ),
                    },
                  ]}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 5 }}
                  dataSource={report?.holidays || []}
                />
              </>
            ),
          },
          {
            key: 'billing',
            label: 'Tagihan dan pembayaran',
            children: (
              <>
                <Alert
                  type="info"
                  message="Tagihan diterbitkan dari snapshot rincian jasa dan sparepart setelah perbaikan. Pembayaran merupakan catatan yang benar-benar diterima; bukan laporan pendapatan akuntansi. Data pembayaran lama belum otomatis dimasukkan. Status pembatalan order menggunakan status terkini."
                  showIcon
                />
                <Row gutter={16} className="mt-3 mb-3">
                  <Col md={8} xs={24}>
                    <Statistic
                      formatter={money}
                      title="Tagihan terbit dalam periode"
                      value={report?.billing_summary?.billed_period ?? 0}
                    />
                  </Col>
                  <Col md={8} xs={24}>
                    <Statistic
                      formatter={money}
                      title="Pembayaran diterima dalam periode"
                      value={report?.billing_summary?.received_period ?? 0}
                    />
                  </Col>
                  <Col md={8} xs={24}>
                    <Statistic
                      value={
                        report?.billing_summary?.outstanding_at_cutoff ?? 0
                      }
                      formatter={money}
                      title="Sisa seluruh tagihan sampai cutoff"
                    />
                  </Col>
                </Row>
                <Button
                  type="primary"
                  className="mb-3"
                  onClick={() => open('invoice')}
                >
                  Terbitkan tagihan
                </Button>
                <Table
                  expandable={{
                    expandedRowRender: (invoice) => (
                      <>
                        <h4>Rincian saat tagihan diterbitkan</h4>
                        <Table
                          columns={[
                            { title: 'Nama', dataIndex: 'name' },
                            {
                              title: 'Jenis',
                              dataIndex: 'type',
                              render: (v) => (v === 1 ? 'Sparepart' : 'Jasa'),
                            },
                            {
                              render: money,
                              title: 'Total',
                              dataIndex: 'amount',
                            },
                          ]}
                          pagination={false}
                          rowKey={(_, i) => i}
                          dataSource={invoice.items || []}
                        />
                        <h4 className="mt-3">Riwayat pembayaran</h4>
                        <Table
                          rowKey="id"
                          pagination={false}
                          columns={paymentColumns}
                          dataSource={invoice.receipts || []}
                        />
                      </>
                    ),
                  }}
                  rowKey="id"
                  loading={isFetching}
                  dataSource={invoices}
                  columns={invoiceColumns}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                />
              </>
            ),
          },
        ].filter((item) => !section || item.key === section)}
        key={section || 'all'}
      />
      <Modal
        title={
          {
            policy: 'Atur target SLA',
            payment: 'Catat pembayaran',
            holiday: 'Tambah hari libur',
            invoice: 'Terbitkan tagihan',
            voidInvoice: 'Batalkan tagihan',
            voidReceipt: 'Batalkan pembayaran',
          }[mode]
        }
        open={!!mode}
        onOk={submit}
        okText="Simpan"
        cancelText="Batal"
        confirmLoading={busy}
        onCancel={() => setMode(null)}
      >
        <Form form={form} layout="vertical">
          {mode === 'policy' && (
            <>
              <p>
                Kosongkan cabang untuk kebijakan umum. Hari kerja Senin–Jumat;
                target dalam menit kerja.
              </p>
              <Form.Item label="Cabang" name="branch_id">
                <SelectBranch allowClear />
              </Form.Item>
              <Form.Item
                name="timezone"
                label="Zona waktu"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    'Asia/Jakarta',
                    'Asia/Makassar',
                    'Asia/Jayapura',
                  ].map((value) => ({ value, label: value }))}
                />
              </Form.Item>
              <Form.Item
                name="work_start"
                label="Jam mulai (HH:mm)"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="work_end"
                label="Jam selesai (HH:mm)"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="response_minutes"
                rules={[{ required: true }]}
                label="Target respons (menit kerja)"
              >
                <InputNumber min={1} max={525600} precision={0} />
              </Form.Item>
              <Form.Item
                name="resolution_minutes"
                rules={[{ required: true }]}
                label="Target penyelesaian (menit kerja)"
              >
                <InputNumber min={1} max={525600} precision={0} />
              </Form.Item>
            </>
          )}
          {mode === 'holiday' && (
            <>
              <Form.Item name="branch_id" label="Cabang (kosong untuk semua)">
                <SelectBranch allowClear />
              </Form.Item>
              <Form.Item
                name="date"
                label="Tanggal libur"
                rules={[{ required: true }]}
              >
                <DatePicker />
              </Form.Item>
              <Form.Item
                name="name"
                label="Keterangan"
                rules={[{ required: true, whitespace: true }]}
              >
                <Input maxLength={255} />
              </Form.Item>
            </>
          )}
          {mode === 'invoice' && (
            <>
              <p>
                Tagihan menyimpan rincian biaya saat diterbitkan. Order harus
                memiliki cabang, rincian biaya, dan sudah selesai diperbaiki.
              </p>
              <Form.Item
                label="Booking"
                name="service_id"
                rules={[{ required: true }]}
              >
                <Select
                  options={eligibleBookings.map((s) => ({
                    value: s.id,
                    label: `${s.booking_code} · ${s.customer?.name || '-'}`,
                  }))}
                  filterOption={false}
                  onSearch={setSearch}
                  placeholder="Cari nomor booking"
                  showSearch
                />
              </Form.Item>
            </>
          )}
          {mode === 'payment' && (
            <>
              <p>Sisa tagihan: {money(selected?.remaining)}</p>
              <Form.Item
                name="amount"
                rules={[{ required: true }]}
                label="Nominal diterima (Rp)"
              >
                <InputNumber min={0.01} className="w-100" stringMode />
              </Form.Item>
              <Form.Item
                name="paid_at"
                label="Tanggal pembayaran"
                rules={[{ required: true }]}
              >
                <DatePicker showTime />
              </Form.Item>
              <Form.Item
                name="method"
                label="Metode"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { value: 'transfer', label: 'Transfer' },
                    { value: 'tunai', label: 'Tunai' },
                    { value: 'lainnya', label: 'Lainnya' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="reference" label="Referensi (opsional)">
                <Input maxLength={255} />
              </Form.Item>
            </>
          )}
          {['voidInvoice', 'voidReceipt'].includes(mode) && (
            <Form.Item
              name="reason"
              label="Alasan pembatalan"
              rules={[{ required: true, whitespace: true }]}
            >
              <Input.TextArea rows={3} maxLength={5000} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </Card>
  );
};

export default SlaBilling;
