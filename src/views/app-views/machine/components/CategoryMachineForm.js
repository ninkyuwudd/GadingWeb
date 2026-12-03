import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { Switch } from 'antd';
import { message } from 'antd';
import { Form, Modal, Input, Button } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useAddCategory, useEditCategory } from 'services/api/machine';

const CategoryMachineForm = ({
  open,
  onClose,
  selected,
  isEditing,
  onRefetch,
}) => {
  const [formAddCategory] = Form.useForm();
  const navigation = useNavigate();

  const { isPendingAdd, mutate: addCategory } = useAddCategory({
    onSuccess: () => {
      message.success('Tambah Kategori berhasil!');
      navigation(`${APP_PREFIX_PATH}/machine`);
      onClose(), onRefetch();
    },
  });
  const { isPendingEdit, mutate: editCategory } = useEditCategory({
    onSuccess: () => {
      message.success('Ubah Kategori berhasil!');
      navigation(`${APP_PREFIX_PATH}/machine`);
      onClose(), onRefetch();
    },
  });

  const onFinish = (values) => {
    const body = {
      name: values?.name,
      is_active: isEditing ? values?.is_active : true,
    };
    if (isEditing) {
      editCategory({ body, category_id: selected?.id });
    } else {
      addCategory({
        body,
      });
    }
  };
  useEffect(() => {
    if (!open) return;
    if (isEditing && selected) {
      formAddCategory.setFieldsValue({
        name: selected?.name,
        is_active: selected?.is_active,
      });
    } else {
      formAddCategory.resetFields();
    }
  }, [formAddCategory, isEditing, selected, open]);

  return (
    <Modal
      footer={[
        <Button
          onClick={onClose}
          key="backCategory"
          disabled={isPendingEdit || isPendingAdd}
        >
          {'Kembali'}
        </Button>,
        <Button
          type="primary"
          htmlType="submit"
          key="saveCategory"
          form="formCategory"
          loading={isPendingEdit || isPendingAdd}
        >
          {'Simpan'}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
      title={isEditing ? 'Ubah Kategori Mesin' : 'Tambah Kategori Mesin'}
    >
      <Form
        layout="vertical"
        id="formCategory"
        onFinish={onFinish}
        form={formAddCategory}
      >
        <Form.Item name="name" label="Nama" rules={FORM_RULES.REQUIRED}>
          <Input placeholder="Masukan Nama" />
        </Form.Item>
        {isEditing && (
          <Form.Item label="Status" name="is_active">
            <Switch
              checkedChildren="Aktif"
              unCheckedChildren="Tidak Aktif"
              defaultChecked
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default CategoryMachineForm;
