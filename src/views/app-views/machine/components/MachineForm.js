import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Utils from 'utils';
import { Switch } from 'antd';
import { message } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { Form, Modal, Input, Button, Select } from 'antd';
import { useAddMachine, useEditMachine } from 'services/api/machine';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';

const MachineAdd = ({
  open,
  onClose,
  selected,
  isEditing,
  onRefetch,
  optionsCategory,
}) => {
  const [formAddMachine] = Form.useForm();
  const navigation = useNavigate();

  const { isPendingAdd, mutate: addMachine } = useAddMachine({
    onSuccess: () => {
      message.success('Tambah Mesin berhasil!');
      navigation(`${APP_PREFIX_PATH}/machine`);
      onClose(), onRefetch();
    },
  });

  const { isPendingEdit, mutate: editMachine } = useEditMachine({
    onSuccess: () => {
      message.success('Ubah Mesin berhasil!');
      navigation(`${APP_PREFIX_PATH}/machine`);
      onClose(), onRefetch();
    },
  });

  const onFinish = (values) => {
    const body = {
      code: values?.code,
      name: values?.name,
      barcode_code: values?.barcode_code,
      is_active: isEditing ? values?.is_active : true,
      machine_category_id: values?.machine_category_id,
      photo_img: values?.photo_img?.[0]?.name || selected?.photo_img,
      barcode_img: values?.barcode_img?.[0]?.name || selected?.barcode_img,
    };
    if (isEditing) {
      editMachine({ body, machine_id: selected?.id });
    } else {
      addMachine({
        body,
      });
    }
  };

  useEffect(() => {
    if (!open) return;
    if (isEditing && selected) {
      formAddMachine.setFieldsValue({
        code: selected?.code,
        name: selected?.name,
        is_active: selected?.is_active,
        barcode_code: selected?.barcode_code,
        machine_category_id: selected?.machine_category_id,
        photo_img: selected?.photo_img
          ? [
              {
                uid: 'photo',
                status: 'done',
                name: selected.photo_img,
                url: selected.photo_image_path_full,
              },
            ]
          : [],
        barcode_img: selected?.barcode_img
          ? [
              {
                uid: 'barcode',
                status: 'done',
                name: selected.barcode_img,
                url: selected.barcode_image_path_full,
              },
            ]
          : [],
      });
    } else {
      formAddMachine.resetFields();
    }
  }, [formAddMachine, isEditing, selected, open]);

  return (
    <Modal
      footer={[
        <Button
          key="back"
          onClick={onClose}
          disabled={isPendingEdit || isPendingAdd}
        >
          {'Kembali'}
        </Button>,
        <Button
          key="save"
          type="primary"
          htmlType="submit"
          form="formMachine"
          loading={isPendingEdit || isPendingAdd}
        >
          {'Simpan'}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
      title={isEditing ? 'Ubah Mesin' : 'Tambah Mesin'}
    >
      <Form
        id="formMachine"
        layout="vertical"
        onFinish={onFinish}
        form={formAddMachine}
      >
        <Form.Item name="code" label="Kode" rules={FORM_RULES.REQUIRED}>
          <Input placeholder="Masukan Kode" />
        </Form.Item>
        <Form.Item name="name" label="Nama" rules={FORM_RULES.REQUIRED}>
          <Input placeholder="Masukan Nama" />
        </Form.Item>
        <Form.Item
          label="Kategory"
          name="machine_category_id"
          rules={FORM_RULES.REQUIRED}
        >
          <Select
            placeholder="pilih"
            options={optionsCategory}
            filterOption={Utils.filterOption}
            showSearch
            allowClear
          />
        </Form.Item>
        <Form.Item
          label="Barcode"
          name="barcode_code"
          rules={FORM_RULES.REQUIRED}
        >
          <Input placeholder="Masukan Barcode" />
        </Form.Item>
        <div className="d-flex" style={{ justifyContent: 'space-around' }}>
          <Form.Item
            name="photo_img"
            label="Foto Mesin"
            rules={FORM_RULES.REQUIRED}
          >
            <UploadAvatarImage maxFiles={1} />
          </Form.Item>
          <Form.Item
            name="barcode_img"
            label="Foto Barcode"
            rules={FORM_RULES.REQUIRED}
          >
            <UploadAvatarImage maxFiles={1} />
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
        </div>
      </Form>
    </Modal>
  );
};

export default MachineAdd;
