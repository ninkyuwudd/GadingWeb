import React from 'react';
import { Link } from 'react-router-dom';

import _ from 'lodash';
import i18n from 'lang';
import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import { PlusCircleOutlined } from '@ant-design/icons';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import { DATE_FORMAT_DD_MM_YYYY } from 'constants/DateConstant';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  Row,
  Col,
  Form,
  Card,
  Table,
  Input,
  Select,
  Button,
  DatePicker,
} from 'antd';

const statusKey = {
  finish: 'Finish',
  canceled: 'Cancel',
  pending: 'Menunggu',
  rejected: 'Ditolak',
  accepted: 'Diterima',
  on_going: 'On Going',
  on_process: 'Proses Perbaikan',
  waiting_approval: 'Persetujuan Customer',
};

const statusOptions = _.keys(statusKey).map((key) => ({
  value: key,
  label: statusKey[key],
}));

const AdminCs = () => {
  const { t } = i18n;
  const [form] = Form.useForm();
  const booking_code = Form.useWatch('booking_code', form);
  const customer_name = Form.useWatch('customer_name', form);
  const technician_name = Form.useWatch('technician_name', form);
  const status = Form.useWatch('status', form);
  const date_range = Form.useWatch('date_range', form);

  let from_booking_date = undefined;
  let to_booking_date = undefined;

  if (date_range?.length) {
    from_booking_date = dayjs(date_range[0]).format('YYYY-MM-DD');
    to_booking_date = dayjs(date_range[0]).format('YYYY-MM-DD');
  }

  const {
    page,
    offset,
    pageSize,
    onPaginationChange,
    onResetPaginationChange,
  } = usePagination();

  const filterParams = {
    page,
    size: pageSize,
    to_booking_date,
    from_booking_date,
    status: status || undefined,
    booking_code: booking_code || undefined,
    customer_name: customer_name || undefined,
    technician_name: technician_name || undefined,
  };

  const { data, isFetching } = useGetBooking({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.services_paginated?.data,
    total: data?.data_body?.services_paginated?.total,
  });

  const columns = [
    {
      title: 'NO',
      dataIndex: 'number',
      render: (_, __, index) => offset + index + 1,
    },
    {
      title: 'BOOKING NUMBER',
      dataIndex: 'booking_code',
    },
    {
      title: 'CREATED DATE',
      dataIndex: 'created_at',
      render: (value) => dayjs(value).format(DATE_FORMAT_DD_MM_YYYY),
    },
    {
      title: 'CUSTOMER',
      dataIndex: ['customer', 'name'],
    },
    {
      title: 'TEKNISI',
      dataIndex: ['technician', 'name'],
    },
    {
      title: 'JADWAL PERBAIKAN',
      dataIndex: 'booking_datetime',
      render: (value) => dayjs(value).format(DATE_FORMAT_DD_MM_YYYY),
    },
    {
      title: 'NAMA MESIN',
      dataIndex: ['machine', 'name'],
    },
    {
      title: 'ORDER STATUS',
      dataIndex: 'status_label',
      render: (value) => statusKey[value],
    },
    {
      title: 'ACTION',
      render: (row) => (
        <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${row.id}`}>
          {'Lihat'}
        </Link>
      ),
    },
  ];

  return (
    <LayoutContainer breadcrumbs={[t('pages.adminCs')]}>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onValuesChange={onResetPaginationChange}
        >
          <Row gutter={16} align="bottom">
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="booking_code" label={'Booking Number'}>
                <Input placeholder={'Masukan booking number'} />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="customer_name" label={'Nama Customer'}>
                <Input placeholder={'Masukan nama customer'} />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item label={'Nama Teknisi'} name="technician_name">
                <Input placeholder={'Masukan nama teknisi'} />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="status" label={'Status'}>
                <Select
                  placeholder={'Pilih'}
                  options={statusOptions}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="date_range" label={'Tgl. Perbaikan'}>
                <DatePicker.RangePicker className="w-100" allowClear />
              </Form.Item>
            </Col>
            <Col
              lg={8}
              xl={18}
              sm={12}
              span={24}
              style={{ textAlignLast: 'end' }}
            >
              <Form.Item>
                <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/add`}>
                  <Button type="primary" icon={<PlusCircleOutlined />}>
                    {'Buat Booking'}
                  </Button>
                </Link>
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <Table
          pagination={{
            total,
            pageSize,
            current: page,
            hideOnSinglePage: true,
            onChange: onPaginationChange,
          }}
          rowKey="key"
          columns={columns}
          dataSource={rows}
          loading={isFetching}
        />
      </Card>
    </LayoutContainer>
  );
};

export default AdminCs;
