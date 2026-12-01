import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import dayjs from 'dayjs';
import { useGetUser } from 'services/api/user';
import { useGetBooking } from 'services/api/booking';
import {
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
  Checkbox,
  Statistic,
  InputNumber,
} from 'antd';
import {
  getQualityHistory,
  useQualityWorkflows,
  createWarrantyClaim,
  decideWarrantyClaim,
  updateWarrantyPolicy,
  createQualityComplaint,
  updateQualityComplaint,
  exportQualityWorkflows,
} from 'services/api/dashboard';

const complaintStatus = {
  new: 'Baru',
  resolved: 'Selesai',
  processing: 'Diproses',
  cancelled: 'Dibatalkan',
  waiting_customer: 'Menunggu pelanggan',
};
const claimStatus = {
  rejected: 'Ditolak',
  approved: 'Diterima',
  pending: 'Menunggu pemeriksaan',
};
const displayDate = (value) =>
  value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-';

const QualityWorkflows = ({
  params,
  section,
  reviews = [],
  candidates = [],
}) => {
  const { data, isError, refetch, isFetching } = useQualityWorkflows(params);
  const report = data?.data_body;
  const userType = useSelector((state) => state.auth.user?.type);
  const candidateOptions = candidates.length
    ? candidates
    : report?.candidates || [];
  const [form] = Form.useForm();
  const [mode, setMode] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bookingSearch, setBookingSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [history, setHistory] = useState(null);
  const serviceId = Form.useWatch('service_id', form);
  const status = Form.useWatch('status', form);
  const { data: bookings } = useGetBooking({
    params: {
      size: 50,
      branch_ids: params.branch_ids,
      to_created_date: params.date_to,
      from_created_date: params.date_from,
      booking_code: bookingSearch || undefined,
    },
  });
  const { data: users } = useGetUser({
    params: { size: 100, keyword: userSearch || undefined },
  });
  const serviceOptions = bookings?.data_body?.services_paginated?.data || [];
  const selectedService = serviceOptions.find((s) => s.id === serviceId);
  const staff = (users?.data_body?.users_paginated?.data || []).filter(
    (user) =>
      ['ADMIN', 'HEAD_TECH'].includes(user.type) &&
      user.is_active &&
      (!selectedService?.branch_id ||
        user.branches?.some(
          (branch) => branch.id === selectedService.branch_id
        ))
  );
  const open = (nextMode, row = null) => {
    setSelected(row);
    setMode(nextMode);
    form.resetFields();
    if (nextMode === 'updateComplaint')
      form.setFieldsValue({
        status: row.status,
        service_id: row.service_id,
        assigned_to: row.assigned_to,
      });
    if (nextMode === 'claim') form.setFieldsValue({ service_id: row?.id });
    if (nextMode === 'policy')
      form.setFieldsValue({ days: report?.warranty_policy?.days || 30 });
  };
  const save = async () => {
    let values;
    try {
      values = await form.validateFields();
    } catch (_) {
      return;
    }
    setBusy(true);
    try {
      if (mode === 'complaint') await createQualityComplaint(values);
      if (mode === 'updateComplaint')
        await updateQualityComplaint(selected.id, values);
      if (mode === 'claim') {
        const candidate = candidateOptions.find(
          (item) => item.id === values.service_id
        );
        if (!candidate?.previous_id)
          throw new Error('Kandidat service tidak tersedia');
        await createWarrantyClaim({
          note: values.note,
          service_id: candidate.id,
          previous_service_id: candidate.previous_id,
          parts_warranty_note: values.parts_warranty_note,
        });
      }
      if (mode === 'decision') await decideWarrantyClaim(selected.id, values);
      if (mode === 'policy') await updateWarrantyPolicy(values);
      message.success('Data berhasil disimpan');
      setMode(null);
      await refetch();
    } catch (error) {
      message.error(
        'Data tidak dapat disimpan. Periksa penanggung jawab, masa garansi, atau status klaim.'
      );
    } finally {
      setBusy(false);
    }
  };
  const showHistory = async (type, row) => {
    try {
      const result = await getQualityHistory(type, row.id);
      setHistory(result.data_body);
    } catch (_) {
      message.error('Riwayat tidak dapat dimuat');
    }
  };
  const download = async () => {
    try {
      const blob = await exportQualityWorkflows(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'komplain-dan-garansi.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (_) {
      message.error('Ekspor tidak dapat diunduh');
    }
  };
  const complaints = report?.complaints || [];
  const claims = report?.claims || [];
  const complaintColumns = [
    { title: 'Booking', dataIndex: 'booking_code' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    { title: 'Komplain', dataIndex: 'description' },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (v) => complaintStatus[v] || v,
    },
    { dataIndex: 'assignee', title: 'Penanggung jawab' },
    {
      title: 'Hasil / alasan',
      dataIndex: 'resolution',
      render: (v) => v || '-',
    },
    { title: 'Dibuat', render: displayDate, dataIndex: 'created_at' },
    {
      title: 'Aksi',
      render: (_, row) => (
        <Space>
          <Button size="small" onClick={() => showHistory('complaints', row)}>
            Riwayat
          </Button>
          {!['resolved', 'cancelled'].includes(row.status) && (
            <Button size="small" onClick={() => open('updateComplaint', row)}>
              Tindak lanjut
            </Button>
          )}
        </Space>
      ),
    },
  ];
  const claimColumns = [
    { title: 'Order baru', dataIndex: 'booking_code' },
    { title: 'Order sebelumnya', dataIndex: 'previous_booking' },
    { dataIndex: 'branch', title: 'Cabang saat ini' },
    { title: 'Pelanggan', dataIndex: 'customer' },
    {
      render: displayDate,
      title: 'Service selesai',
      dataIndex: 'previous_finished_at',
    },
    {
      render: displayDate,
      title: 'Akhir garansi jasa',
      dataIndex: 'warranty_end_at',
    },
    {
      render: displayDate,
      dataIndex: 'ordered_at',
      title: 'Order baru dibuat',
    },
    {
      title: 'Keputusan',
      dataIndex: 'status',
      render: (v) => claimStatus[v] || v,
    },
    { title: 'Catatan', dataIndex: 'note', render: (v) => v || '-' },
    {
      render: (v) => v || '-',
      title: 'Ketentuan sparepart',
      dataIndex: 'parts_warranty_note',
    },
    {
      title: 'Aksi',
      render: (_, row) => (
        <Space>
          <Button size="small" onClick={() => showHistory('claims', row)}>
            Riwayat
          </Button>
          {row.status === 'pending' &&
            ['HEAD_TECH', 'SUPER_ADMIN'].includes(userType) && (
              <Button size="small" onClick={() => open('decision', row)}>
                Periksa
              </Button>
            )}
        </Space>
      ),
    },
  ];
  return (
    <div className="mt-4">
      <h4>Penanganan komplain dan garansi jasa</h4>
      <Alert
        type="info"
        message={`Periode mengikuti tanggal order dibuat. Review tidak otomatis menjadi komplain. Garansi jasa saat ini ${report?.warranty_policy?.days ?? 30} hari kalender; klaim diperiksa sebelum diterima. Garansi sparepart mengikuti ketentuan masing-masing.`}
        showIcon
      />
      {userType === 'SUPER_ADMIN' && (
        <div className="mt-3">
          <Button onClick={() => open('policy')}>Atur masa garansi jasa</Button>
        </div>
      )}
      {isError && (
        <Alert
          type="error"
          message="Data komplain dan garansi tidak dapat dimuat."
          showIcon
        />
      )}
      <div className="mt-3">
        <Button onClick={download}>Ekspor komplain dan garansi</Button>
      </div>
      <Tabs
        items={[
          {
            key: 'complaints',
            label: `Komplain (${complaints.length})`,
            children: (
              <>
                <Space className="mb-3" wrap>
                  {Object.entries(complaintStatus).map(([key, label]) => (
                    <Statistic
                      value={
                        complaints.filter((row) => row.status === key).length
                      }
                      key={key}
                      title={label}
                    />
                  ))}
                </Space>
                <div className="mb-3">
                  <Button type="primary" onClick={() => open('complaint')}>
                    Catat komplain
                  </Button>
                </div>
                <Table
                  rowKey="id"
                  loading={isFetching}
                  dataSource={complaints}
                  columns={complaintColumns}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                />
              </>
            ),
          },
          {
            key: 'claims',
            label: `Klaim garansi (${claims.length})`,
            children: (
              <>
                <Space className="mb-3" wrap>
                  {Object.entries(claimStatus).map(([key, label]) => (
                    <Statistic
                      key={key}
                      title={label}
                      value={claims.filter((row) => row.status === key).length}
                    />
                  ))}
                </Space>
                <div className="mb-3">
                  <Button
                    type="primary"
                    onClick={() => open('claim')}
                    disabled={!candidateOptions.length}
                  >
                    Catat klaim dari kandidat
                  </Button>
                </div>
                <Table
                  rowKey="id"
                  dataSource={claims}
                  loading={isFetching}
                  columns={claimColumns}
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
            complaint: 'Catat komplain',
            decision: 'Keputusan klaim',
            policy: 'Atur garansi jasa',
            claim: 'Catat klaim garansi',
            updateComplaint: 'Tindak lanjut komplain',
          }[mode]
        }
        onOk={save}
        open={!!mode}
        okText="Simpan"
        cancelText="Batal"
        confirmLoading={busy}
        onCancel={() => setMode(null)}
      >
        <Form form={form} layout="vertical">
          {mode === 'complaint' && (
            <>
              <Form.Item
                label="Booking"
                name="service_id"
                rules={[{ required: true }]}
              >
                <Select
                  options={serviceOptions.map((s) => ({
                    value: s.id,
                    label: `${s.booking_code} · ${s.customer?.name || '-'}`,
                  }))}
                  onChange={(value) =>
                    form.setFieldsValue({
                      review_id: null,
                      assigned_to:
                        serviceOptions.find((s) => s.id === value)
                          ?.user_admin_id || null,
                    })
                  }
                  filterOption={false}
                  onSearch={setBookingSearch}
                  placeholder="Cari nomor booking"
                  showSearch
                />
              </Form.Item>
              <Form.Item name="review_id" label="Review terkait (opsional)">
                <Select
                  options={reviews
                    .filter((r) => r.service_id === serviceId)
                    .map((r) => ({
                      value: r.id,
                      label: `${r.rating ?? '-'} / 5 · ${r.review || '-'}`,
                    }))}
                  allowClear
                />
              </Form.Item>
              <Form.Item
                name="description"
                label="Isi komplain"
                rules={[{ required: true, whitespace: true }]}
              >
                <Input.TextArea rows={3} maxLength={5000} />
              </Form.Item>
            </>
          )}
          {mode === 'updateComplaint' && (
            <Form.Item name="service_id" hidden>
              <Input />
            </Form.Item>
          )}
          {['complaint', 'updateComplaint'].includes(mode) && (
            <>
              <Form.Item
                name="assigned_to"
                rules={[{ required: true }]}
                label="Penanggung jawab (admin / kepala teknisi cabang)"
              >
                <Select
                  options={staff.map((u) => ({
                    value: u.id,
                    label: `${u.name} · ${u.type}`,
                  }))}
                  filterOption={false}
                  onSearch={setUserSearch}
                  placeholder="Cari nama petugas"
                  showSearch
                />
              </Form.Item>
              {mode === 'updateComplaint' && (
                <>
                  <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true }]}
                  >
                    <Select
                      options={Object.entries(complaintStatus).map(
                        ([value, label]) => ({ value, label })
                      )}
                    />
                  </Form.Item>
                  <Form.Item
                    rules={
                      ['resolved', 'cancelled'].includes(status)
                        ? [{ required: true, whitespace: true }]
                        : []
                    }
                    name="note"
                    label="Hasil penyelesaian / catatan"
                  >
                    <Input.TextArea rows={3} maxLength={5000} />
                  </Form.Item>
                </>
              )}
            </>
          )}
          {mode === 'claim' && (
            <>
              <Form.Item
                name="service_id"
                rules={[{ required: true }]}
                label="Kandidat service ulang"
              >
                <Select
                  options={candidateOptions.map((c) => ({
                    value: c.id,
                    label: `${c.booking_code} · sebelumnya ${c.previous_booking} · ${c.machine || '-'}`,
                  }))}
                  optionFilterProp="label"
                  showSearch
                />
              </Form.Item>
              <Form.Item name="note" label="Catatan pemeriksaan awal">
                <Input.TextArea rows={3} maxLength={5000} />
              </Form.Item>
              <Form.Item
                name="parts_warranty_note"
                label="Ketentuan garansi sparepart (opsional)"
              >
                <Input.TextArea rows={2} maxLength={5000} />
              </Form.Item>
            </>
          )}
          {mode === 'decision' && (
            <>
              <Form.Item
                name="status"
                label="Keputusan"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { value: 'approved', label: 'Terima klaim jasa' },
                    { value: 'rejected', label: 'Tolak klaim' },
                  ]}
                />
              </Form.Item>
              {status === 'approved' && (
                <Form.Item
                  rules={[
                    {
                      validator: (_, value) =>
                        value
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error(
                                'Konfirmasi pemeriksaan terlebih dahulu'
                              )
                            ),
                    },
                  ]}
                  name="same_issue"
                  valuePropName="checked"
                >
                  <Checkbox>
                    Masalah dan tindakan sesuai service sebelumnya
                  </Checkbox>
                </Form.Item>
              )}
              <Form.Item
                rules={
                  status === 'rejected'
                    ? [{ required: true, whitespace: true }]
                    : []
                }
                name="note"
                label="Catatan / alasan penolakan"
              >
                <Input.TextArea rows={3} maxLength={5000} />
              </Form.Item>
            </>
          )}
          {mode === 'policy' && (
            <>
              <p>
                Perubahan berlaku untuk pekerjaan yang selesai setelah waktu
                perubahan. Klaim dan pekerjaan sebelumnya tetap memakai aturan
                saat selesai.
              </p>
              <Form.Item
                name="days"
                rules={[{ required: true }]}
                label="Masa garansi jasa (hari kalender)"
              >
                <InputNumber min={1} max={3650} precision={0} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
      <Modal
        open={!!history}
        title="Riwayat penanganan"
        onCancel={() => setHistory(null)}
        footer={<Button onClick={() => setHistory(null)}>Tutup</Button>}
      >
        <Table
          columns={[
            { title: 'Waktu', render: displayDate, dataIndex: 'created_at' },
            { title: 'Petugas', dataIndex: 'actor' },
            {
              dataIndex: 'assignee',
              render: (v) => v || '-',
              title: 'Penanggung jawab',
            },
            {
              title: 'Status',
              dataIndex: 'status',
              render: (v) => complaintStatus[v] || claimStatus[v] || v,
            },
            { title: 'Catatan', dataIndex: 'note' },
          ]}
          rowKey="id"
          pagination={false}
          dataSource={history || []}
        />
      </Modal>
    </div>
  );
};

export default QualityWorkflows;
