import React from 'react';
import { Link } from 'react-router-dom';

import i18n from 'lang';
import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import ServiceExportButton from 'components/shared-components/ServiceExportButton';
import ServiceBranchSelect from 'components/shared-components/ServiceBranchSelect';
import ServiceActivityExportButton from 'components/shared-components/ServiceActivityExportButton';
import {
  Row,
  Col,
  Tag,
  Form,
  Card,
  Table,
  Input,
  Select,
  DatePicker,
} from 'antd';

import OperationsMap from '../dashboard/components/OperationsMap';

const statusOptions = [
  { value: 'pending', label: 'Menunggu', badgeColor: 'warning' },
  { value: 'accepted', label: 'Diterima', badgeColor: 'lime' },
  { label: 'Ditolak', value: 'rejected', badgeColor: 'error' },
  { value: 'on_going', label: 'Outstanding', badgeColor: 'processing' },
  { value: 'on_process', badgeColor: 'purple', label: 'Proses Perbaikan' },
  {
    badgeColor: 'cyan',
    value: 'waiting_approval',
    label: 'Persetujuan Customer',
  },
  { value: 'finish', label: 'Finish', badgeColor: 'success' },
  { value: 'cancel', label: 'Cancel', badgeColor: 'red' },
];

const HeadTechnician = () => {
  const { t } = i18n;
  const [form] = Form.useForm();
  const booking_code = Form.useWatch('booking_code', form);
  const customer_name = Form.useWatch('customer_name', form);
  const technician_name = Form.useWatch('technician_name', form);
  const status = Form.useWatch('status', form);
  const date_range = Form.useWatch('date_range', form);
  const branch_id = Form.useWatch('branch_id', form);

  let from_booking_date = undefined;
  let to_booking_date = undefined;

  if (date_range?.length) {
    from_booking_date = dayjs(date_range[0]).format('YYYY-MM-DD');
    to_booking_date = dayjs(date_range[1]).format('YYYY-MM-DD');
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
    branch_id: branch_id || undefined,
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

  const serviceTypeKeys = {
    SERVICES: 'Servis',
    NEW_INSTALL: 'Install Baru',
  };

  const columns = [
    {
      title: t('headTechnician.list.table.columns.action'),
      render: (row) => (
        <Tooltip title={t('headTechnician.list.table.action.viewButton.label')}>
          <Link
            to={`${APP_PREFIX_PATH}/head-technician/booking/${row.id}`}
            aria-label={t('headTechnician.list.table.action.viewButton.label')}
          >
            <EyeOutlined />
          </Link>
        </Tooltip>
      ),
    },
    {
      dataIndex: 'number',
      render: (_, __, index) => offset + index + 1,
      title: t('headTechnician.list.table.columns.no'),
    },
    {
      dataIndex: 'booking_code',
      title: t('headTechnician.list.table.columns.bookingNumber'),
    },
    {
      dataIndex: 'created_at',
      render: (value) => dayjs(value).format('DD-MM-YYYY'),
      title: t('headTechnician.list.table.columns.createdDate'),
    },
    {
      dataIndex: ['customer', 'name'],
      title: t('headTechnician.list.table.columns.customer'),
    },
    {
      dataIndex: ['technician', 'name'],
      title: t('headTechnician.list.table.columns.technician'),
    },
    {
      dataIndex: ['detail', 'schedule_datetime'],
      title: t('headTechnician.list.table.columns.serviceDate'),
      render: (value) =>
        value ? dayjs(value).format('DD-MM-YYYY HH:mm:ss') : null,
    },
    {
      dataIndex: ['machine', 'master_machine', 'name'],
      title: t('headTechnician.list.table.columns.machine'),
    },
    {
      title: 'LAYANAN',
      dataIndex: 'service_type',
      render: (value) => serviceTypeKeys[value],
    },
    {
      dataIndex: 'status_label',
      title: t('headTechnician.list.table.columns.orderStatus'),
      render: (value) => {
        const status = statusOptions.find((x) => x.value === value);
        return <Tag color={status.badgeColor}>{status.label}</Tag>;
      },
    },
  ];

  return (
    <LayoutContainer breadcrumbs={[t('pages.headTechnician')]}>
      <OperationsMap branchId={branch_id} />
      <Card>
        <Form
          form={form}
          layout="vertical"
          onValuesChange={onResetPaginationChange}
        >
          <Row gutter={16} align="bottom">
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="booking_code"
                label={t('headTechnician.list.filter.form.bookingNumber.label')}
              >
                <Input
                  placeholder={t(
                    'headTechnician.list.filter.form.bookingNumber.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="customer_name"
                label={t('headTechnician.list.filter.form.customerName.label')}
              >
                <Input
                  placeholder={t(
                    'headTechnician.list.filter.form.customerName.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={t(
                  'headTechnician.list.filter.form.technicianName.label'
                )}
                name="technician_name"
              >
                <Input
                  placeholder={t(
                    'headTechnician.list.filter.form.technicianName.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="status"
                label={t('headTechnician.list.filter.form.status.label')}
              >
                <Select
                  placeholder={t(
                    'headTechnician.list.filter.form.status.placeholder'
                  )}
                  options={statusOptions}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="date_range"
                label={t('headTechnician.list.filter.form.dateRange.label')}
              >
                <DatePicker.RangePicker className="w-100" allowClear />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item label="Cabang" name="branch_id">
                <ServiceBranchSelect />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item>
                <span className="mr-2">
                  <ServiceActivityExportButton branchId={branch_id} />
                </span>
                <ServiceExportButton params={filterParams} />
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
            showSizeChanger: false,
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

export default HeadTechnician;
