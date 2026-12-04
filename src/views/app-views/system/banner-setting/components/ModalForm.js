import React, { useEffect } from 'react';

import { FORM_RULES } from 'constants/FormRulesConstant';
import { useAddBanner, useUpdateBanner } from 'services/api/banner';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';
import { Form, Input, Modal, Button, Switch, message, InputNumber } from 'antd';

const ModalForm = ({ open, onClose, selected, isEditing, onSuccess }) => {
  const [form] = Form.useForm();

  const { mutate: addBanner, isPending: isPendingAdd } = useAddBanner({
    onSuccess: () => {
      message.success('Banner berhasil ditambahkan!');
      onSuccess();
      onClose();
    },
  });

  const { mutate: updateBanner, isPending: isPendingUpdate } = useUpdateBanner({
    onSuccess: () => {
      message.success('Banner berhasil diubah!');
      onSuccess();
      onClose();
    },
  });

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEditing) {
      form.setFieldsValue({
        title: selected.title,
        link_url: selected.link_url,
        sort_order: selected.sort_order,
        is_active: !!selected.is_active,
        image: selected.image
          ? [
              {
                status: 'done',
                uid: selected.image,
                name: selected.image,
                url: selected.image_url,
              },
            ]
          : [],
      });
    }
  }, [form, open, isEditing, selected]);

  const onFinish = (values) => {
    const body = {
      title: values.title || null,
      is_active: !!values.is_active,
      image: values.image?.[0]?.name,
      link_url: values.link_url || null,
      ...(values.sort_order != null ? { sort_order: values.sort_order } : {}),
    };
    if (isEditing) {
      updateBanner({ id: selected.id, body });
    } else {
      addBanner({ body });
    }
  };

  return (
    <Modal
      title={
        <div className="text-primary">
          {isEditing ? 'Ubah' : 'Tambah'} Banner
        </div>
      }
      footer={[
        <Button key="back" onClick={onClose}>
          Kembali
        </Button>,
        <Button
          key="save"
          type="primary"
          form="formBanner"
          htmlType="submit"
          loading={isPendingAdd || isPendingUpdate}
        >
          Simpan
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
    >
      <Form
        form={form}
        id="formBanner"
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ is_active: true }}
      >
        <Form.Item
          name="image"
          label="Gambar Banner"
          rules={FORM_RULES.REQUIRED}
          extra="Disarankan rasio sekitar 2,6 : 1 (misalnya 1200 × 460 px), JPG/PNG/WebP maksimal 10 MB."
        >
          <UploadAvatarImage maxFiles={1} />
        </Form.Item>
        <Form.Item name="title" label="Judul (opsional)">
          <Input
            maxLength={120}
            placeholder="Misal: Promo service akhir tahun"
          />
        </Form.Item>
        <Form.Item
          rules={[
            {
              type: 'url',
              message: 'Link harus berupa URL lengkap, misal https://...',
            },
          ]}
          name="link_url"
          label="Link (opsional)"
        >
          <Input placeholder="https://..." />
        </Form.Item>
        <Form.Item
          name="sort_order"
          label="Urutan tampil"
          extra="Angka kecil tampil lebih dulu. Kosongkan untuk ditaruh paling akhir."
        >
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Status" name="is_active" valuePropName="checked">
          <Switch checkedChildren="Aktif" unCheckedChildren="Tidak Aktif" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalForm;
