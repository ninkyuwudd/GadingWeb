import React, { useEffect } from 'react';

import { FORM_RULES } from 'constants/FormRulesConstant';
import { useUpdateMyProfile } from 'services/api/account';
import { Form, Input, Modal, Button, message } from 'antd';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';

const ModalForm = ({ open, onClose, profile, refetch }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        email: profile?.email || null,
        full_name: profile?.name || null,
        mobile_number: profile?.mobile_number || null,
        file: profile?.profile?.image_path_full
          ? [{ url: profile?.profile?.image_path_full }]
          : null,
      });
    }
  }, [
    form,
    open,
    profile?.email,
    profile?.mobile_number,
    profile?.name,
    profile?.profile?.image_path_full,
  ]);

  const { isPending, mutate: updateMyProfile } = useUpdateMyProfile({
    onSuccess: () => {
      message.success('Ubah profile berhasil!');
      onClose();
      refetch();
    },
  });

  const onFinish = (values) => {
    const body = {
      email: values.email,
      full_name: values.full_name,
      mobile_number: values.mobile_number,
      image_path: values.file?.length
        ? values.file[0].name
          ? values.file[0].name
          : undefined
        : null,
    };
    updateMyProfile({ body });
  };

  return (
    <Modal
      footer={[
        <Button key="back" onClick={onClose} disabled={isPending}>
          Kembali
        </Button>,
        <Button
          key="save"
          type="primary"
          htmlType="submit"
          form="formProfile"
          loading={isPending}
        >
          Simpan
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
      title={<div className="text-primary">Edit Profile</div>}
    >
      <Form form={form} id="formProfile" layout="vertical" onFinish={onFinish}>
        <Form.Item name="file" label="Foto Profile">
          <UploadAvatarImage maxFiles={1} />
        </Form.Item>
        <Form.Item label="Nama" name="full_name" rules={FORM_RULES.REQUIRED}>
          <Input placeholder="Masukan nama" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
        >
          <Input placeholder="Masukan email" />
        </Form.Item>
        <Form.Item
          name="mobile_number"
          label="No. Handphone"
          normalize={(e) => e.replace(/[^0-9.]/, '')}
          rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.PHONE_NUMBER]}
        >
          <Input placeholder="Masukan no. handphone" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default ModalForm;
