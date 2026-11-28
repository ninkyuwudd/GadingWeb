import React, { useEffect } from 'react';

import _ from 'lodash';
import dayjs from 'dayjs';
import { Table } from 'antd';
import { Modal } from 'antd';
import { Input } from 'antd';
import { DatePicker } from 'antd';
import { Form, Button } from 'antd';
import { useGetAllMachine } from 'services/api/machine';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';

import SelectMachine from './SelectMachine';

const MachineForm = ({ rows, setRows }) => {
  const [form] = Form.useForm();
  const { open, onOpen, onClose } = useDisclosure();

  const filterParams = {
    page: 1,
    size: 999999999,
    is_active: true,
  };

  const { data } = useGetAllMachine({
    params: filterParams,
  });

  const options = _.map(
    data?.data_body?.master_machine_paginated?.data,
    (item) => ({
      data: item,
      value: item.id,
      label: item.name,
    })
  );

  const columns = [
    {
      title: 'Kode',
      dataIndex: 'master_machine_id',
      render: (value) => _.find(options, (x) => x.value === value)?.data?.code,
    },
    {
      title: 'Nama',
      dataIndex: 'master_machine_id',
      render: (value) => _.find(options, (x) => x.value === value)?.label,
    },
    {
      title: 'Kategori',
      dataIndex: 'master_machine_id',
      render: (value) =>
        _.find(options, (x) => x.value === value)?.data?.machine_category,
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
    },
    {
      title: 'Tgl. Pembelian',
      dataIndex: 'purchased_date',
    },
  ];

  const onSubmit = (values) => {
    const newRows = rows;
    newRows.push({
      serial_number: values.serial_number,
      master_machine_id: values.master_machine_id,
      purchased_date: values.purchased_date
        ? dayjs(values.purchased_date).format('YYYY-MM-DD')
        : null,
    });
    setRows([...newRows]);
    onClose();
  };

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [form, open]);

  return (
    <div>
      <div className="float-right mb-2">
        <Button type="primary" onClick={onOpen} ghost>
          Tambah Mesin
        </Button>
      </div>
      <Table dataSource={rows} columns={columns} pagination={false} />
      <Modal
        footer={[
          <Button key="back" onClick={onClose}>
            Kembali
          </Button>,
          <Button
            key="save"
            type="primary"
            htmlType="submit"
            form="formMachine"
          >
            Simpan
          </Button>,
        ]}
        open={open}
        onCancel={onClose}
      >
        <Form
          form={form}
          id="formMachine"
          layout="vertical"
          onFinish={onSubmit}
        >
          <Form.Item
            label="Mesin"
            name="master_machine_id"
            rules={FORM_RULES.REQUIRED}
          >
            <SelectMachine />
          </Form.Item>
          <Form.Item
            name="serial_number"
            label="Serial Number"
            rules={FORM_RULES.REQUIRED}
          >
            <Input placeholder="Masukan serial number" />
          </Form.Item>
          <Form.Item
            name="purchased_date"
            label="Tanggal Pembelian"
            rules={FORM_RULES.REQUIRED}
          >
            <DatePicker className="w-100" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MachineForm;
