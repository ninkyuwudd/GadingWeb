import React, { useEffect } from 'react';

import Utils from 'utils';
import { Select } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import SelectRole from 'components/shared-components/Select/SelectRole';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import { Form, Modal, Input, Button, Switch, message, Skeleton } from 'antd';
import { useAddUser, useUpdateUser, useGetUserDetail } from 'services/api/user';

const ModalForm = ({ open, onClose, selected, onSuccess, isEditing }) => {
  const [form] = Form.useForm();

  const { data, isFetching } = useGetUserDetail({ user_id: selected?.id });

  const { mutate: addUser, isPending: isLoadingAdd } = useAddUser({
    onSuccess: () => {
      message.success('Tambah user berhasil!');
      onSuccess();
      onClose();
    },
  });

  const { mutate: updateUser, isPending: isLoadingUpdate } = useUpdateUser({
    onSuccess: () => {
      message.success('Ubah user berhasil!');
      onSuccess();
      onClose();
    },
  });

  const onFinish = async () => {
    const values = await form.validateFields();
    const body = {
      type: values.type,
      email: values.email,
      role_id: values.role_id,
      full_name: values.full_name,
      branch_ids: values.branch_ids,
      is_active: values.is_active ? 1 : 0,
      mobile_number: values.mobile_number,
    };

    if (isEditing) {
      updateUser({
        body,
        user_id: selected?.id,
      });
    } else {
      addUser({ body });
    }
  };

  useEffect(() => {
    if (!open) return;
    if (isEditing) {
      const userData = data?.data_body?.user ?? {};
      form.setFieldsValue({
        type: userData.type,
        email: userData.email,
        full_name: userData.name,
        is_active: !!userData.is_active,
        role_id: userData.roles?.[0]?.id,
        mobile_number: userData.mobile_number,
        branch_ids: userData.branches?.map((item) => item.id),
      });
    } else {
      form.resetFields();
    }
  }, [data?.data_body?.user, form, isEditing, open]);

  return (
    <Modal
      title={
        <div className="text-primary">
          {isEditing ? 'Ubah' : 'Tambah'} Pengguna
        </div>
      }
      footer={[
        <Button key="back" onClick={onClose}>
          Kembali
        </Button>,
        <Button
          key="save"
          type="primary"
          form="formUser"
          htmlType="submit"
          hidden={isFetching}
          loading={isLoadingAdd || isLoadingUpdate}
        >
          Simpan
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
    >
      {isFetching && <Skeleton active />}
      <Form
        form={form}
        id="formUser"
        layout="vertical"
        hidden={isFetching}
        onFinish={onFinish}
        initialValues={{ is_active: true }}
      >
        <Form.Item
          name="full_name"
          label="Nama Pengguna"
          rules={FORM_RULES.REQUIRED}
        >
          <Input placeholder="Masukan nama pengguna" />
        </Form.Item>
        <Form.Item
          name="branch_ids"
          label="Pilih Cabang"
          rules={FORM_RULES.REQUIRED}
        >
          <SelectBranch mode="multiple" />
        </Form.Item>
        <Form.Item
          label="No Telp"
          name="mobile_number"
          normalize={(e) => e.replace(/[^0-9.]/, '')}
          rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.MOBILE_PHONE_NUMBER]}
        >
          <Input placeholder="Masukan no. telp" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
        >
          <Input placeholder="Masukan email" />
        </Form.Item>
        <Form.Item
          name="role_id"
          label="Pilih Access"
          rules={FORM_RULES.REQUIRED}
        >
          <SelectRole />
        </Form.Item>
        <Form.Item
          name="type"
          label="Tipe Pengguna"
          rules={FORM_RULES.REQUIRED}
        >
          <Select
            options={[
              { value: 'SUPER_ADMIN', label: 'Super Admin' },
              { value: 'ADMIN', label: 'Admin' },
              { value: 'HEAD_TECH', label: 'Kepala Teknisi' },
              { value: 'TECH', label: 'Teknisi' },
            ]}
            placeholder="pilih"
            filterOption={Utils.filterOption}
            allowClear
            showSearch
          />
        </Form.Item>
        <Form.Item label="Status" name="is_active" valuePropName="checked">
          <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default ModalForm;
