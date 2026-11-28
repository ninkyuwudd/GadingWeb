import React, { useEffect } from 'react';
import { NumericFormat } from 'react-number-format';

import _ from 'lodash';
import Utils from 'utils';
import { Image, Select, message } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';
import {
  FormOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';
import {
  useAddBookingItemList,
  useAddWaitingCustomerApproval,
} from 'services/api/booking';
import {
  Row,
  Col,
  Form,
  Modal,
  Input,
  Space,
  Table,
  Button,
  InputNumber,
} from 'antd';

const ModalFormTable = ({
  open,
  onClose,
  selected,
  onSuccess,
  serviceId,
  itemList = [],
}) => {
  const [form] = Form.useForm();
  const cost = Form.useWatch('cost', form) || 0;
  const amount = Form.useWatch('amount', form) || 0;
  const total = cost * amount;

  const { isPending, mutate: addBookingItemList } = useAddBookingItemList({
    onSuccess: () => {
      message.success('Simpan data berhasil');
      onSuccess();
    },
  });

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ ...selected });
    } else {
      form.resetFields();
    }
  }, [form, open, selected]);

  const onFinish = (values) => {
    const body = {
      list: [],
      service_cost: 0,
    };

    if (selected.id) {
      body.list = [
        ...itemList.map((item) => {
          if (selected.id === item.id) {
            return {
              cost: values.cost,
              type: values.type,
              amount: values.amount,
              sparepart_name: values.sparepart_name,
            };
          } else {
            return {
              cost: item.cost,
              type: item.type,
              amount: item.amount,
              sparepart_name: item.sparepart_name,
            };
          }
        }),
      ];
    } else {
      body.list = [
        ...itemList.map((item) => ({
          cost: item.cost,
          type: item.type,
          amount: item.amount,
          sparepart_name: item.sparepart_name,
        })),
        {
          cost: values.cost,
          type: values.type,
          amount: values.amount,
          sparepart_name: values.sparepart_name,
        },
      ];
    }

    body.service_cost = _.sumBy(body.list, (x) => x.cost * x.amount);
    addBookingItemList({ body, service_id: serviceId });
  };

  return (
    <Modal
      footer={[
        <Button key="back" onClick={onClose}>
          {'Kembali'}
        </Button>,
        <Button
          key="save"
          type="primary"
          form="formTable"
          htmlType="submit"
          loading={isPending}
        >
          {'Simpan'}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
      title={<h4 className="text-primary">{'Biaya Separepart Service'}</h4>}
    >
      <Form form={form} id="formTable" layout="vertical" onFinish={onFinish}>
        <Row gutter={16} align="bottom">
          <Col span={24}>
            <Form.Item
              name="type"
              label={'Jenis Biaya'}
              rules={FORM_RULES.REQUIRED}
            >
              <Select
                options={[
                  { label: 'Sparepart', value: 'sparepart' },
                  { label: 'Service', value: 'service' },
                ]}
                placeholder="Pilih"
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label={'Nama'}
              name="sparepart_name"
              rules={FORM_RULES.REQUIRED}
            >
              <Input placeholder="Masukan nama" />
            </Form.Item>
          </Col>
          <Col sm={12} span={24}>
            <Form.Item name="cost" label={'Harga'} rules={FORM_RULES.REQUIRED}>
              <InputNumber
                className="w-100"
                placeholder="Masukan harga"
                parser={Utils.parserThousandSeparator}
                formatter={Utils.formatterThousandSeparator}
              />
            </Form.Item>
          </Col>
          <Col sm={12} span={24}>
            <Form.Item
              name="amount"
              label={'Jumlah'}
              rules={FORM_RULES.REQUIRED}
            >
              <InputNumber
                className="w-100"
                placeholder="Masukan jumlah"
                parser={Utils.parserThousandSeparator}
                formatter={Utils.formatterThousandSeparator}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label={'Total'}>
              <h4 className="text-primary">
                <NumericFormat
                  value={total}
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

const AfterService = ({ data = {}, reftechBooking }) => {
  const [form] = Form.useForm();
  const { open, onOpen, onClose, selected, onSelected } =
    useSelectedDisclosure();

  const { mutateAsync: addBookingItemList } = useAddBookingItemList({
    onSuccess: () => {
      message.success('Simpan data berhasil');
      reftechBooking();
    },
  });

  const onDeleteItemList = (id) => {
    const list = _.filter(data.list, (x) => x.id !== id);
    const service_cost = _.sumBy(list, (x) => x.cost * x.amount);

    Modal.confirm({
      title: 'Info',
      okText: 'Lanjutkan',
      cancelText: 'Batalkan',
      content: 'Apakah anda yakin untuk menghapus data ini?',
      onOk: () =>
        addBookingItemList({
          service_id: data.id,
          body: { list, service_cost },
        }).catch(console.log),
    });
  };

  const columns = [
    {
      title: 'NO',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'NAMA',
      render: (row) => (
        <div>
          <div>{row.sparepart_name || '-'}</div>
          <small className="text-muted">{row.type}</small>
        </div>
      ),
    },
    {
      title: 'JUMLAH',
      dataIndex: 'amount',
    },
    {
      dataIndex: 'cost',
      title: 'HARGA PCS',
      render: (value) => (
        <NumericFormat value={value} displayType="text" thousandSeparator />
      ),
    },
    {
      title: 'SUB TOTAL',
      render: (row) => (
        <NumericFormat
          displayType="text"
          value={row.cost * row.amount}
          thousandSeparator
        />
      ),
    },
    {
      title: 'ACTION',
      render: (row) => (
        <Space size="large">
          <a className="text-danger" onClick={() => onDeleteItemList(row.id)}>
            <DeleteOutlined />
          </a>
          <a onClick={() => onSelected(row)}>
            <FormOutlined />
          </a>
        </Space>
      ),
    },
  ];

  if (
    data.status_label === 'waiting_approval' ||
    data.status_label === 'finish'
  ) {
    columns.pop();
  }

  const {
    mutate: addWaitingCustomerApproval,
    isPending: isPendingWaitingCustomerApproval,
  } = useAddWaitingCustomerApproval({
    onSuccess: () => {
      message.success('Data berhasil disimpan!');
      reftechBooking();
    },
  });

  const onFinish = (values) => {
    const body = {
      feedback: values.feedback,
      description: values.description,
      photos: _.map(values.photos, (photo) => photo.name),
    };
    addWaitingCustomerApproval({ body, service_id: data.id });
  };

  const readOnly =
    data.detail?.description &&
    data.detail?.feedback &&
    data.status_photos?.['waiting_approval']?.length;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      hideRequiredMark={readOnly}
    >
      <h4 className="text-primary">After Service</h4>
      <Form.Item
        name="description"
        rules={FORM_RULES.REQUIRED}
        label={'Service Description'}
      >
        {readOnly ? (
          <b>{data.detail?.description || '-'}</b>
        ) : (
          <Input.TextArea placeholder="___" />
        )}
      </Form.Item>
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
                      value={_.sumBy(row, (x) => x.amount * x.cost)}
                      thousandSeparator
                    />
                  }
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
          columns={columns}
          pagination={false}
          dataSource={data.list}
        />
        <ModalFormTable
          open={open}
          onClose={onClose}
          serviceId={data.id}
          selected={selected}
          itemList={data.list}
          onSuccess={reftechBooking}
        />
        <br />
        <div hidden>
          <small className="text-muted">TERAKHIR DIUPDATE OLEH</small>
          <div>
            {'___'} {'___'}
          </div>
        </div>

        {!!(
          data.status_label !== 'finish' &&
          data.status_label !== 'waiting_approval'
        ) && (
          <Button
            type="primary"
            className="mt-3"
            onClick={onOpen}
            icon={<PlusCircleOutlined />}
            ghost
            block
          >
            Tambah Item
          </Button>
        )}
      </Form.Item>
      <Form.Item
        name="feedback"
        label={'Service Feedback'}
        rules={FORM_RULES.REQUIRED}
      >
        {readOnly ? (
          <b>{data.detail?.feedback || '-'}</b>
        ) : (
          <Input.TextArea placeholder="___" />
        )}
      </Form.Item>
      <Form.Item
        name="photos"
        rules={FORM_RULES.REQUIRED}
        label={'Foto After Service'}
      >
        {readOnly ? (
          data.status_photos?.['waiting_approval']?.length ? (
            data.status_photos['waiting_approval'].map((item, index) => (
              <Image
                style={{
                  width: '100px',
                  height: '100px',
                  objectFit: 'cover',
                }}
                alt=""
                key={index}
                className="rounded mr-3"
                src={item.image_path_full}
              />
            ))
          ) : (
            '-'
          )
        ) : (
          <UploadAvatarImage />
        )}
      </Form.Item>
      {!readOnly && (
        <div className="text-right">
          <Button
            type="primary"
            htmlType="submit"
            loading={isPendingWaitingCustomerApproval}
          >
            Simpan
          </Button>
        </div>
      )}
    </Form>
  );
};

export default AfterService;
