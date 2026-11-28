import React, { useState } from 'react';

import dayjs from 'dayjs';
import { exportServiceActivity } from 'services/api/booking';
import { Form, Modal, Button, message, DatePicker } from 'antd';
import ServiceBranchSelect from 'components/shared-components/ServiceBranchSelect';

const ServiceActivityExportButton = ({ branchId }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const show = () => {
    form.setFieldsValue({ branch_id: branchId, activityRange: null });
    setOpen(true);
  };

  const download = async (values) => {
    const range = values.activityRange;
    setLoading(true);
    try {
      const blob = await exportServiceActivity({
        branch_id: values.branch_id || undefined,
        activity_to: range?.length
          ? dayjs(range[1]).format('YYYY-MM-DD')
          : undefined,
        activity_from: range?.length
          ? dayjs(range[0]).format('YYYY-MM-DD')
          : undefined,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aktivitas-service-${dayjs().format('YYYY-MM-DD')}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      setOpen(false);
    } catch (error) {
      message.error('Gagal mengunduh aktivitas service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={show}>Export Aktivitas</Button>
      <Modal
        footer={[
          <Button
            key="cancel"
            disabled={loading}
            onClick={() => setOpen(false)}
          >
            Batal
          </Button>,
          <Button
            key="download"
            type="primary"
            loading={loading}
            onClick={() => form.submit()}
          >
            Unduh Excel
          </Button>,
        ]}
        open={open}
        closable={!loading}
        maskClosable={!loading}
        onCancel={() => setOpen(false)}
        title="Export Aktivitas Service"
      >
        <p>
          Periode mengikuti waktu aktivitas, bukan tanggal booking. Kosongkan
          periode untuk semua riwayat yang tersedia. Ekspor ini menggunakan
          filter periode dan cabang di bawah, bukan filter lain pada tabel.
        </p>
        <Form form={form} layout="vertical" onFinish={download}>
          <Form.Item name="activityRange" label="Periode aktivitas">
            <DatePicker.RangePicker className="w-100" allowClear />
          </Form.Item>
          <Form.Item label="Cabang" name="branch_id">
            <ServiceBranchSelect />
          </Form.Item>
        </Form>
        <p>
          Riwayat lama mungkin tidak menyimpan peran petugas. Cabang work order
          dan teknisi yang ditampilkan adalah data saat ini.
        </p>
      </Modal>
    </>
  );
};

export default ServiceActivityExportButton;
