import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

import dayjs from 'dayjs';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import {
  useOperationsReport,
  exportOperationsReport,
  saveIssueClassification,
} from 'services/api/dashboard';
import {
  Col,
  Row,
  Card,
  Form,
  Tabs,
  Alert,
  Modal,
  Space,
  Table,
  Button,
  Select,
  message,
  DatePicker,
} from 'antd';

const eventLabels = {
  export: 'Ekspor',
  status: 'Status service',
  branch: 'Perpindahan cabang',
  assignment: 'Penugasan teknisi',
  classification: 'Kategori kerusakan',
};
const formatDate = (value) =>
  value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-';

const OperationsReport = ({ section }) => {
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [period] = useState(() => [dayjs().startOf('month'), dayjs()]);
  const [issuePage, setIssuePage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const range = Form.useWatch('period', form) || period;
  const branches = Form.useWatch('branch_ids', form);
  const issue = Form.useWatch('issue_category', form);
  const event = Form.useWatch('event_type', form);
  const params = {
    issue_page: issuePage,
    activity_page: activityPage,
    event_type: event || undefined,
    issue_category: issue || undefined,
    date_to: range?.[1]?.format('YYYY-MM-DD'),
    date_from: range?.[0]?.format('YYYY-MM-DD'),
    branch_ids: branches?.length ? branches : undefined,
  };
  const { data, isError, refetch, isFetching } = useOperationsReport(params);
  const report = data?.data_body;
  const issueOptions = Object.entries(report?.issue_categories || {}).map(
    ([value, label]) => ({ value, label })
  );
  const actionOptions = Object.entries(report?.action_categories || {}).map(
    ([value, label]) => ({ value, label })
  );
  const beginEdit = (row) => {
    setEditing(row);
    editForm.setFieldsValue({
      issue_category: row.issue_category || null,
      action_category: row.action_category || null,
    });
  };
  const save = async () => {
    const values = await editForm.validateFields();
    setSaving(true);
    try {
      await saveIssueClassification(editing.id, {
        issue_category: values.issue_category || null,
        action_category: values.action_category || null,
      });
      message.success('Kategori berhasil disimpan');
      setEditing(null);
      await refetch();
    } catch (error) {
      message.error('Kategori tidak dapat disimpan');
    } finally {
      setSaving(false);
    }
  };
  const download = async (kind) => {
    setDownloading(true);
    try {
      const blob = await exportOperationsReport({ ...params, kind });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `laporan-${kind}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Laporan tidak dapat diunduh.');
    } finally {
      setDownloading(false);
    }
  };
  const issueColumns = [
    { title: 'Booking', dataIndex: 'booking_code' },
    { title: 'Dibuat', render: formatDate, dataIndex: 'created_at' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { title: 'Mesin', dataIndex: 'machine' },
    { title: 'Nomor seri', dataIndex: 'serial_number' },
    { dataIndex: 'problem', title: 'Keluhan asli', render: (v) => v || '-' },
    {
      render: (v) => v || '-',
      dataIndex: 'description',
      title: 'Deskripsi service',
    },
    {
      title: 'Kategori kerusakan',
      dataIndex: 'issue_category',
      render: (v) => report?.issue_categories?.[v] || 'Belum dikategorikan',
    },
    {
      title: 'Kategori tindakan',
      dataIndex: 'action_category',
      render: (v) => report?.action_categories?.[v] || 'Belum dikategorikan',
    },
    {
      title: 'Aksi',
      render: (_, row) => (
        <Button size="small" onClick={() => beginEdit(row)}>
          Ubah kategori
        </Button>
      ),
    },
  ];
  const activityColumns = [
    { title: 'Waktu', dataIndex: 'time', render: formatDate },
    { title: 'Jenis', dataIndex: 'type', render: (v) => eventLabels[v] || v },
    { title: 'Petugas', dataIndex: 'actor', render: (v) => v || '-' },
    {
      dataIndex: 'actor_role',
      render: (v) => v || '-',
      title: 'Peran saat dicatat',
    },
    { title: 'Booking', dataIndex: 'booking', render: (v) => v || '-' },
    { title: 'Cabang', dataIndex: 'branch', render: (v) => v || '-' },
    { title: 'Rincian', dataIndex: 'detail' },
  ];
  return (
    <Card
      title={
        section === 'issues'
          ? 'Laporan jenis kerusakan'
          : section === 'activity'
            ? 'Laporan aktivitas sistem'
            : 'Laporan kerusakan dan aktivitas sistem'
      }
    >
      <Form
        onValuesChange={() => {
          setIssuePage(1);
          setActivityPage(1);
        }}
        form={form}
        layout="vertical"
        initialValues={{ period }}
      >
        <Row gutter={16}>
          <Col md={8} xs={24}>
            <Form.Item name="period" label="Periode">
              <DatePicker.RangePicker
                className="w-100"
                allowClear={false}
                disabledDate={(d) => d && d.isAfter(dayjs(), 'day')}
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24}>
            <Form.Item label="Cabang" name="branch_ids">
              <SelectBranch mode="multiple" allowClear />
            </Form.Item>
          </Col>
          <Col md={4} xs={24}>
            <Form.Item name="issue_category" label="Kategori kerusakan">
              <Select
                options={[
                  ...issueOptions,
                  { value: 'unclassified', label: 'Belum dikategorikan' },
                ]}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col md={4} xs={24}>
            <Form.Item name="event_type" label="Jenis aktivitas">
              <Select
                options={Object.entries(eventLabels).map(([value, label]) => ({
                  value,
                  label,
                }))}
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
      {isError && (
        <Alert
          type="error"
          className="mb-3"
          message="Laporan tidak dapat dimuat. Periksa filter atau persempit periode."
          showIcon
        />
      )}
      <Tabs
        items={[
          {
            key: 'issues',
            label: `Jenis kerusakan (${report?.issue_total ?? 0})`,
            children: (
              <>
                <Alert
                  type="info"
                  className="mb-3"
                  message="Kategori diisi manual. Keluhan lama tetap ditampilkan sebagai teks asli dan belum otomatis dikategorikan."
                  showIcon
                />
                {!!report?.issue_total && (
                  <ReactApexChart
                    series={[
                      {
                        name: 'Order',
                        data: report.issue_counts.map((r) => r.count),
                      },
                    ]}
                    options={{
                      chart: { toolbar: { show: false } },
                      plotOptions: { bar: { horizontal: true } },
                      xaxis: {
                        categories: report.issue_counts.map((r) => r.label),
                      },
                    }}
                    type="bar"
                    height={260}
                  />
                )}
                <Space className="mb-3">
                  <Button
                    loading={downloading}
                    onClick={() => download('issues')}
                  >
                    Ekspor kerusakan
                  </Button>
                </Space>
                <Table
                  pagination={{
                    pageSize: 25,
                    current: issuePage,
                    onChange: setIssuePage,
                    total: report?.issue_total || 0,
                  }}
                  rowKey="id"
                  loading={isFetching}
                  columns={issueColumns}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.issues || []}
                />
              </>
            ),
          },
          {
            key: 'activity',
            label: `Aktivitas sistem (${report?.activity_total ?? 0})`,
            children: (
              <>
                <Alert
                  type="info"
                  className="mb-3"
                  message="Menampilkan riwayat status, cabang, kategori dan ekspor yang tercatat. Aktivitas lama yang tidak dicatat tidak dapat ditampilkan. Ekspor lintas cabang tidak ditampilkan saat filter cabang dipilih."
                  showIcon
                />
                <Space className="mb-3">
                  <Button
                    loading={downloading}
                    onClick={() => download('activities')}
                  >
                    Ekspor aktivitas
                  </Button>
                </Space>
                <Table
                  pagination={{
                    pageSize: 25,
                    current: activityPage,
                    onChange: setActivityPage,
                    total: report?.activity_total || 0,
                  }}
                  rowKey="id"
                  loading={isFetching}
                  columns={activityColumns}
                  scroll={{ x: 'max-content' }}
                  dataSource={report?.activities || []}
                />
              </>
            ),
          },
        ].filter((item) => !section || item.key === section)}
        key={section || 'all'}
      />
      <Modal
        onOk={save}
        okText="Simpan"
        open={!!editing}
        cancelText="Batal"
        confirmLoading={saving}
        onCancel={() => setEditing(null)}
        title={`Kategori: ${editing?.booking_code || ''}`}
      >
        <p>Keluhan asli: {editing?.problem || '-'}</p>
        <Form form={editForm} layout="vertical">
          <Form.Item name="issue_category" label="Kategori kerusakan">
            <Select
              options={issueOptions}
              placeholder="Belum dikategorikan"
              allowClear
            />
          </Form.Item>
          <Form.Item name="action_category" label="Kategori tindakan">
            <Select
              options={actionOptions}
              placeholder="Belum dikategorikan"
              allowClear
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default OperationsReport;
