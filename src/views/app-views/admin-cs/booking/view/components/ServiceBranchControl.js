import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import dayjs from 'dayjs';
import { Form, Input, Modal, Button, message } from 'antd';
import { transferServiceBranch } from 'services/api/booking';
import AdminNoteInput from 'components/shared-components/AdminNoteInput';
import ServiceBranchSelect from 'components/shared-components/ServiceBranchSelect';

const ServiceBranchControl = ({ booking, onAccept, onRefresh }) => {
  const user = useSelector((state) => state.auth.user);
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const open = (nextMode) => {
    const branches = booking.customer?.branches || [];
    form.setFieldsValue({
      note: '',
      reason: '',
      branch_id:
        nextMode === 'accept' && branches.length === 1
          ? branches[0].id
          : undefined,
    });
    setMode(nextMode);
  };
  const submit = async (values) => {
    setLoading(true);
    try {
      if (mode === 'accept') await onAccept(values.branch_id, values.note);
      else {
        await transferServiceBranch(booking.id, values);
        message.success('Cabang berhasil diperbarui');
        await onRefresh();
      }
      setMode(null);
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          'Gagal menyimpan cabang. Periksa cabang dan penugasan teknisi.'
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mb-3">
      <strong>
        Cabang penanggung jawab: {booking.branch?.name || 'Belum diketahui'}
      </strong>{' '}
      {booking.status_label === 'pending' &&
        !booking.branch_id &&
        ['ADMIN', 'SUPER_ADMIN'].includes(user?.type) && (
          <Button type="primary" onClick={() => open('accept')}>
            Terima booking
          </Button>
        )}
      {user?.type === 'SUPER_ADMIN' && booking.status_label !== 'pending' && (
        <Button onClick={() => open('transfer')}>
          Pindahkan / tetapkan cabang
        </Button>
      )}
      {!!booking.branch_history?.length && (
        <div className="mt-2">
          <strong>Riwayat cabang</strong>
          {booking.branch_history.map((item, index) => (
            <div key={index}>
              {dayjs(item.created_at).format('DD-MM-YYYY HH:mm')} —{' '}
              {item.from_branch || 'Belum diketahui'} → {item.to_branch} (
              {item.actor}): {item.reason || '-'}
            </div>
          ))}
        </div>
      )}
      <Modal
        title={
          mode === 'accept' ? 'Terima booking' : 'Pindahkan / tetapkan cabang'
        }
        open={!!mode}
        okText="Simpan"
        confirmLoading={loading}
        onOk={() => form.submit()}
        onCancel={() => setMode(null)}
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item
            name="branch_id"
            label="Cabang penanggung jawab"
            rules={[{ required: true, message: 'Pilih cabang' }]}
          >
            <ServiceBranchSelect />
          </Form.Item>
          {mode === 'accept' && (
            <Form.Item
              name="note"
              label="Catatan untuk pesanan (opsional)"
              extra="Tampil untuk admin, teknisi, dan customer. Tidak bisa diubah setelah disimpan."
            >
              <AdminNoteInput />
            </Form.Item>
          )}
          {mode === 'transfer' && (
            <Form.Item
              rules={[
                { required: true, whitespace: true, message: 'Isi alasan' },
              ]}
              name="reason"
              label="Alasan"
            >
              <Input.TextArea maxLength={1000} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceBranchControl;
