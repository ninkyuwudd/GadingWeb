import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Utils from 'utils';
import { Spin } from 'antd';
import { Switch } from 'antd';
import { message } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useQueryClient } from '@tanstack/react-query';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { Form, Modal, Input, Button, Select } from 'antd';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';
import {
  useAddMachine,
  useEditMachine,
  useGetFindMachineDetail,
} from 'services/api/machine';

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
  const queryClient = useQueryClient();

  // Always load the latest data of the machine being opened, instead of the
  // table row, which can still be the old one (e.g. without the photo that
  // was just uploaded) until the table finishes refreshing.
  const { data: detailResponse, isFetching: isFetchingDetail } =
    useGetFindMachineDetail({
      machine_id: open && isEditing ? selected?.id : undefined,
    });
  const detail = detailResponse?.data_body?.master_machine;
  const machine = detail?.id === selected?.id ? detail : selected;

  const { mutate: addMachine, isPending: isPendingAdd } = useAddMachine({
    onSuccess: () => {
      message.success('Tambah Mesin berhasil!');
      navigation(`${APP_PREFIX_PATH}/machine`);
      onClose(), onRefetch();
    },
  });

  const { mutate: editMachine, isPending: isPendingEdit } = useEditMachine({
    onSuccess: () => {
      message.success('Ubah Mesin berhasil!');
      queryClient.invalidateQueries({ queryKey: ['get-find-machine-detail'] });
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
      photo_img: values?.photo_img?.[0]?.name || machine?.photo_img,
      barcode_img: values?.barcode_img?.[0]?.name || machine?.barcode_img,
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
    if (isEditing && machine) {
      formAddMachine.setFieldsValue({
        code: machine?.code,
        name: machine?.name,
        is_active: machine?.is_active,
        barcode_code: machine?.barcode_code,
        machine_category_id: machine?.machine_category_id,
        photo_img: machine?.photo_img
          ? [
              {
                uid: 'photo',
                status: 'done',
                name: machine.photo_img,
                url: machine.photo_image_path_full,
              },
            ]
          : [],
        barcode_img: machine?.barcode_img
          ? [
              {
                uid: 'barcode',
                status: 'done',
                name: machine.barcode_img,
                url: machine.barcode_image_path_full,
              },
            ]
          : [],
      });
    } else {
      formAddMachine.resetFields();
    }
  }, [formAddMachine, isEditing, machine, open]);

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
      <Spin spinning={isEditing && isFetchingDetail}>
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
      </Spin>
    </Modal>
  );
};

export default MachineAdd;
