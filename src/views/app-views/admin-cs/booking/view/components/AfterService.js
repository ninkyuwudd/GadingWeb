import React from 'react';
import { NumericFormat } from 'react-number-format';

import _ from 'lodash';
import dayjs from 'dayjs';
import { faker } from '@faker-js/faker';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import {
  FormOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';
import {
  Row,
  Col,
  Form,
  Modal,
  Input,
  Space,
  Table,
  Select,
  Button,
  InputNumber,
} from 'antd';

const rows = Array.from({ length: 2 }, (_, index) => ({
  id: faker.string.uuid(),
  number: index + 1,
  amount: faker.number.octal(),
  name: faker.commerce.product(),
  price: faker.number.int({ min: 10000, max: 1000000 }),
  sub_total: faker.number.int({ min: 10000, max: 1000000 }),
}));

const ModalFormTable = ({ open, onClose }) => {
  return (
    <Modal
      footer={[
        <Button key="back" onClick={onClose}>
          {'Kembali'}
        </Button>,
        <Button key="save" type="primary">
          {'Simpan'}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
      title={<h4 className="text-primary">{'Biaya Separepart Service'}</h4>}
    >
      <Form layout="vertical">
        <Row gutter={16} align="bottom">
          <Col span={24}>
            <Form.Item label={'Jenis Biaya'}>
              <Select placeholder="Pilih" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label={'Nama'}>
              <Input placeholder="Masukan nama" />
            </Form.Item>
          </Col>
          <Col sm={12} span={24}>
            <Form.Item label={'Harga'}>
              <InputNumber className="w-100" placeholder="Masukan harga" />
            </Form.Item>
          </Col>
          <Col sm={12} span={24}>
            <Form.Item label={'Jumlah'}>
              <InputNumber className="w-100" placeholder="Masukan jumlah" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label={'Total'}>
              <h4 className="text-primary">
                <NumericFormat
                  value={100000}
                  displayType="text"
                  thousandSeparator
                />
              </h4>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

const AfterService = () => {
  const { open, onOpen, onClose, onSelected } = useSelectedDisclosure();
  const columns = [
    {
      title: 'NO',
      dataIndex: 'number',
    },
    {
      title: 'NAMA',
      dataIndex: 'name',
    },
    {
      title: 'JUMLAH',
      dataIndex: 'amount',
    },
    {
      dataIndex: 'price',
      title: 'HARGA PCS',
      render: (value) => (
        <NumericFormat value={value} displayType="text" thousandSeparator />
      ),
    },
    {
      title: 'SUB TOTAL',
      dataIndex: 'sub_total',
      render: (value) => (
        <NumericFormat value={value} displayType="text" thousandSeparator />
      ),
    },
    {
      title: 'ACTION',
      render: (row) => (
        <Space size="large">
          <a className="text-danger">
            <DeleteOutlined />
          </a>
          <a onClick={() => onSelected(row)}>
            <FormOutlined />
          </a>
        </Space>
      ),
    },
  ];

  return (
    <Form layout="vertical">
      <h4 className="text-primary">After Service</h4>
      <Form.Item label={'Service Description'}>{'___'}</Form.Item>
      <Form.Item label={'Biaya Service'}>
        <Table
          summary={(row) => (
            <Table.Summary>
              <Table.Summary.Row>
                <Table.Summary.Cell colSpan={4} />
                <Table.Summary.Cell colSpan={2}>
                  {
                    <NumericFormat
                      displayType="text"
                      value={_.sumBy(row, (x) => x.sub_total)}
                      thousandSeparator
                    />
                  }
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
          columns={columns}
          dataSource={rows}
          pagination={false}
        />
        <ModalFormTable open={open} onClose={onClose} />
        <br />
        <div>
          <small className="text-muted">TERAKHIR DIUPDATE OLEH</small>
          <div>
            {faker.person.fullName()} {dayjs().format('DD-MM-YYYY HH:mm:ss')}
          </div>
        </div>
        <br />
        <Button
          type="primary"
          onClick={onOpen}
          icon={<PlusCircleOutlined />}
          ghost
          block
        >
          Tambah Item
        </Button>
      </Form.Item>
      <Form.Item label={'Service Feedback'}>{'___'}</Form.Item>
      <Form.Item label={'Foto After Service'}>{'___'}</Form.Item>
    </Form>
  );
};

export default AfterService;
