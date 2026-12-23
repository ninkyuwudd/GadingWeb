import React, { useEffect } from 'react';

import dayjs from 'dayjs';
import { message } from 'antd';
import { Form, Modal } from 'antd';
import { Input, DatePicker } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useAddCustomerMachine, useEditCustomerMachine } from 'services/api/user';

import SelectMachine from '../add/components/SelectMachine';

const MachineFormModal = ({ open, machine, onClose, onSaved, customerId }) => {
  const [form] = Form.useForm();
  const isEdit = !!machine?.id;

  const done = (text) => () => {
    message.success(text);
    onSaved?.();
    onClose?.();
  };

  const { mutate: addMachine, isPending: isAdding } = useAddCustomerMachine({
    onSuccess: done('Mesin ditambahkan.'),
  });
  const { mutate: editMachine, isPending: isEditing } = useEditCustomerMachine({
    onSuccess: done('Mesin diperbarui.'),
  });

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      serial_number: machine?.serial_number,
      master_machine_id: machine?.master_machine_id,
      purchased_date: machine?.purchased_date
        ? dayjs(machine.purchased_date)
        : null,
    });
  }, [open, machine, form]);

  const onSubmit = (values) => {
    if (!customerId) return;
    const body = {
      serial_number: values.serial_number,
      master_machine_id: values.master_machine_id,
      purchased_date: values.purchased_date
        ? dayjs(values.purchased_date).format('YYYY-MM-DD')
        : null,
    };
    if (isEdit) {
      editMachine({ id: customerId, body, machine_id: machine.id });
    } else {
      addMachine({ id: customerId, body });
    }
  };

  return (
    <Modal
      open={open}
      okText="Simpan"
      onCancel={onClose}
      cancelText="Batal"
      maskClosable={false}
      onOk={() => form.submit()}
      confirmLoading={isAdding || isEditing}
      title={isEdit ? 'Edit Mesin' : 'Tambah Mesin'}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          label="Mesin"
          name="master_machine_id"
          rules={FORM_RULES.REQUIRED}
        >
          <SelectMachine />
        </Form.Item>
        <Form.Item
          name="serial_number"
          label="Nomor Seri (SN)"
          rules={FORM_RULES.REQUIRED}
        >
          <Input placeholder="Masukan nomor seri" />
        </Form.Item>
        <Form.Item name="purchased_date" label="Tanggal Pembelian">
          <DatePicker className="w-100" format="DD-MM-YYYY" />
        </Form.Item>
        <p className="text-muted" style={{ fontSize: 12, marginBottom: 0 }}>
          QR &amp; label mesin dibuat otomatis dari kode mesin dan nomor seri
          saat disimpan.
        </p>
      </Form>
    </Modal>
  );
};

export default MachineFormModal;
