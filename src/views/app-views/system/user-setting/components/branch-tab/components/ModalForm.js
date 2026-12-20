import React, { useEffect } from 'react';

import { FORM_RULES } from 'constants/FormRulesConstant';
import { Form, Modal, Input, Button, Switch, message, Skeleton } from 'antd';
import SelectSearchCity from 'components/shared-components/Select/SelectSearchCity';
import {
  useAddBranch,
  useUpdateBranch,
  useGetBranchDetail,
} from 'services/api/branch';

const ModalForm = ({ open, onClose, selected, onSuccess, isEditing }) => {
  const [form] = Form.useForm();

  const { data, isFetching } = useGetBranchDetail({
    branch_id: selected?.id,
  });

  const { mutate: addBranch, isPending: isLoadingAdd } = useAddBranch({
    onSuccess: () => {
      message.success('Tambah Cabang berhasil!');
      form.resetFields();
      onSuccess();
      onClose();
    },
  });

  const { mutate: updateBranch, isPending: isLoadingUpdate } = useUpdateBranch({
    onSuccess: () => {
      message.success('Ubah Cabang berhasil!');
      form.resetFields();
      onSuccess();
      onClose();
    },
  });

  const onFinish = async () => {
    const values = await form.validateFields();
    const body = {
      name: values.name,
      city_ids: values.city_ids,
      code: values.code || undefined,
      description: values.description,
      is_active: values.is_active ? 1 : 0,
    };

    if (isEditing) {
      updateBranch({ body, branch_id: selected?.id });
    } else {
      addBranch({ body });
    }
  };

  useEffect(() => {
    if (!open) return;
    if (isEditing) {
      const branchData = data?.data_body?.branch ?? {};
      form.setFieldsValue({
        name: branchData.name,
        code: branchData.code,
        is_active: !!branchData.is_active,
        description: branchData.description,
        city_ids: branchData?.cities?.map((item) => item.id),
      });
    } else {
      form.resetFields();
    }
  }, [data?.data_body?.branch, form, isEditing, open]);

  return (
    <Modal
      title={
        <div className="text-primary">
          {isEditing ? 'Ubah' : 'Tambah'} Cabang
        </div>
      }
      footer={[
        <Button key="back" onClick={onClose}>
          Kembali
        </Button>,
        <Button
          key="save"
          type="primary"
          htmlType="submit"
          form="formBranch"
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
        id="formBranch"
        layout="vertical"
        hidden={isFetching}
        onFinish={onFinish}
        initialValues={{ is_active: true }}
      >
        <Form.Item name="name" label="Nama Cabang" rules={FORM_RULES.REQUIRED}>
          <Input placeholder="Masukan nama cabang" />
        </Form.Item>
        <Form.Item
          rules={[
            { pattern: /^[0-9]{3}$/, message: 'Kode cabang harus 3 angka' },
          ]}
          name="code"
          label="Kode Cabang"
          extra="3 angka, dipakai di depan nomor pesanan (contoh 001-26120001). Kosongkan untuk nomor otomatis."
        >
          <Input maxLength={3} placeholder="Otomatis" />
        </Form.Item>
        <Form.Item label="City" name="city_ids" rules={FORM_RULES.REQUIRED}>
          <SelectSearchCity mode="multiple" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea placeholder="Masukan description" />
        </Form.Item>
        <Form.Item label="Status" name="is_active" valuePropName="checked">
          <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default ModalForm;
