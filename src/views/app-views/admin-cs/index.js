import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import i18n from 'lang';
import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBooking } from 'services/api/booking';
import { PlusCircleOutlined } from '@ant-design/icons';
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
  Button,
  DatePicker,
} from 'antd';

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

const AdminCs = () => {
  const { t } = i18n;
  const [form] = Form.useForm();
  const userType = useSelector((state) => state.auth.user?.type);
  const booking_code = Form.useWatch('booking_code', form);
  const customer_name = Form.useWatch('customer_name', form);
  const technician_name = Form.useWatch('technician_name', form);
  const status = Form.useWatch('status', form);
  const date_range = Form.useWatch('date_range', form);
  const branch_id = Form.useWatch('branch_id', form);
  const service_type = Form.useWatch('service_type', form);
  const branch_unknown = Form.useWatch('branch_unknown', form);

  let from_created_date = undefined;
  let to_created_date = undefined;

  if (date_range?.length) {
    from_created_date = dayjs(date_range[0]).format('YYYY-MM-DD');
    to_created_date = dayjs(date_range[1]).format('YYYY-MM-DD');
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
    to_created_date,
    from_created_date,
    status: status || undefined,
    branch_id: branch_id || undefined,
    service_type: service_type || undefined,
    booking_code: booking_code || undefined,
    customer_name: customer_name || undefined,
    branch_unknown: branch_unknown || undefined,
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
      title: t('adminCs.list.table.columns.action'),
      render: (row) => (
        <Tooltip title={t('adminCs.list.table.action.viewButton.label')}>
          <Link
            to={`${APP_PREFIX_PATH}/admin-cs/booking/${row.id}`}
            aria-label={t('adminCs.list.table.action.viewButton.label')}
          >
            <EyeOutlined />
          </Link>
        </Tooltip>
      ),
    },
    {
      dataIndex: 'number',
      title: t('adminCs.list.table.columns.no'),
      render: (_, __, index) => offset + index + 1,
    },
    {
      dataIndex: 'booking_code',
      title: t('adminCs.list.table.columns.bookingNumber'),
    },
    {
      dataIndex: 'created_at',
      title: t('adminCs.list.table.columns.createdDate'),
      render: (value) => dayjs(value).format('DD-MM-YYYY'),
    },
    {
      dataIndex: ['customer', 'name'],
      title: t('adminCs.list.table.columns.customer'),
    },
    {
      dataIndex: ['customer', 'company_name'],
      title: t('adminCs.list.table.columns.companyName'),
    },
    {
      dataIndex: ['branch', 'name'],
      title: 'CABANG PENANGGUNG JAWAB',
      render: (value) => value || 'Belum diketahui',
    },
    {
      dataIndex: ['technician', 'name'],
      title: t('adminCs.list.table.columns.technician'),
    },
    {
      dataIndex: ['detail', 'schedule_datetime'],
      title: t('adminCs.list.table.columns.serviceDate'),
      render: (value) =>
        value ? dayjs(value).format('DD-MM-YYYY HH:mm:ss') : null,
    },
    {
      title: t('adminCs.list.table.columns.machine'),
      dataIndex: ['machine', 'master_machine', 'name'],
    },
    { title: 'NO. SERI', dataIndex: ['machine', 'serial_number'] },
    { title: 'KELUHAN', dataIndex: ['detail', 'problem'] },
    {
      title: 'SELESAI PERBAIKAN',
      dataIndex: ['detail', 'finish_datetime'],
      render: (value) =>
        value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-',
    },
    {
      title: 'LAYANAN',
      dataIndex: 'service_type',
      render: (value) => serviceTypeKeys[value],
    },
    {
      dataIndex: 'status_label',
      title: t('adminCs.list.table.columns.orderStatus'),
      render: (value) => {
        const status = statusOptions.find((x) => x.value === value);
        return <Tag color={status.badgeColor}>{status.label}</Tag>;
      },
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
              <Form.Item
                name="booking_code"
                label={t('adminCs.list.filter.form.bookingNumber.label')}
              >
                <Input
                  placeholder={t(
                    'adminCs.list.filter.form.bookingNumber.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="customer_name"
                label={t('adminCs.list.filter.form.customerName.label')}
              >
                <Input
                  placeholder={t(
                    'adminCs.list.filter.form.customerName.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="technician_name"
                label={t('adminCs.list.filter.form.technicianName.label')}
              >
                <Input
                  placeholder={t(
                    'adminCs.list.filter.form.technicianName.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="status"
                label={t('adminCs.list.filter.form.status.label')}
              >
                <Select
                  options={statusOptions}
                  placeholder={t('adminCs.list.filter.form.status.placeholder')}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="date_range" label="Tanggal order dibuat">
                <DatePicker.RangePicker className="w-100" allowClear />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item label="Cabang" name="branch_id">
                <ServiceBranchSelect />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="service_type" label="Jenis layanan">
                <Select
                  options={[
                    { label: 'Servis', value: 'SERVICES' },
                    { value: 'NEW_INSTALL', label: 'Install Baru' },
                  ]}
                  allowClear
                />
              </Form.Item>
            </Col>
            {userType === 'SUPER_ADMIN' && (
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item name="branch_unknown" label="Kondisi cabang">
                  <Select
                    options={[
                      { value: '1', label: 'Belum diketahui / ditentukan' },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
            )}
            <Col
              lg={8}
              xl={18}
              sm={12}
              span={24}
              style={{ textAlignLast: 'end' }}
            >
              <Form.Item>
                <span className="mr-2">
                  <ServiceActivityExportButton branchId={branch_id} />
                </span>
                <span className="mr-2">
                  <ServiceExportButton params={filterParams} />
                </span>
                <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/add`}>
                  <Button type="primary" icon={<PlusCircleOutlined />}>
                    {t('adminCs.list.filter.action.createButton.label')}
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
            showSizeChanger: false,
            onChange: onPaginationChange,
          }}
          rowKey="key"
          columns={columns}
          dataSource={rows}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </LayoutContainer>
  );
};

export default AdminCs;
