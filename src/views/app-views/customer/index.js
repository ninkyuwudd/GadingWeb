import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import i18n from 'lang';
import { Input } from 'antd';
import { Tooltip } from 'antd';
import { Form, Button, message } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { Col, Row, Tag, Card, Space, Table } from 'antd';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useCanDelete } from 'utils/hooks/useMenuActions';
import { deleteCustomer } from 'services/api/data-deletion';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import { useGetUser, exportCustomerMaster } from 'services/api/user';
import DeleteAction from 'components/shared-components/DeleteAction';
import LayoutContainer from 'components/shared-components/LayoutContainer';

const Customer = () => {
  const { t } = i18n;
  const [form] = Form.useForm();
  const [exporting, setExporting] = useState(false);

  const customer_name = Form.useWatch('customer_name', form);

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
    type: 'CUSTOMER',
    keyword: customer_name || undefined,
  };
  const download = async () => {
    setExporting(true);
    try {
      const blob = await exportCustomerMaster({
        keyword: customer_name || undefined,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'master-pelanggan.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error(
        'Gagal mengunduh. Jika hasil lebih dari 2.000 pelanggan, persempit pencarian nama.'
      );
    } finally {
      setExporting(false);
    }
  };

  const canDelete = useCanDelete('customer');
  const { data, refetch, isFetching } = useGetUser({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.users_paginated?.data,
    total: data?.data_body?.users_paginated?.total,
  });

  const columns = [
    {
      title: 'ACTION',
      render: (row) => (
        <Space>
          <Tooltip title="Lihat">
            <Link
              aria-label="Lihat"
              to={`${APP_PREFIX_PATH}/customer/${row.id}`}
            >
              <EyeOutlined />
            </Link>
          </Tooltip>
          {canDelete && (
            <DeleteAction
              name={row.name}
              label="customer"
              onDeleted={refetch}
              onDelete={() => deleteCustomer(row.id)}
            />
          )}
        </Space>
      ),
    },
    {
      title: 'NO',
      dataIndex: 'number',
      render: (_, __, index) => offset + index + 1,
    },
    {
      dataIndex: 'name',
      title: 'CUSTOMER NAME',
      render: (name, row) => (
        <>
          {name}{' '}
          {row.is_activated === false && (
            <Tag color="orange">Belum aktivasi</Tag>
          )}
        </>
      ),
    },
    {
      title: 'EMAIL',
      dataIndex: 'email',
    },
    {
      title: 'PHONE NUMBER',
      dataIndex: 'mobile_number',
    },
    {
      width: 150,
      title: 'CABANG',
      dataIndex: 'branches',
      render: (branches) => (
        <>
          {branches && branches.length > 0 ? (
            branches.map((branch) => <span key={branch.id}>{branch.name}</span>)
          ) : (
            <span>-</span>
          )}
        </>
      ),
    },
  ];
  return (
    <LayoutContainer breadcrumbs={[t('pages.customer')]}>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onValuesChange={onResetPaginationChange}
        >
          <Row gutter={16} align="bottom">
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="customer_name" label={'Nama Customer'}>
                <Input placeholder={'Masukan nama customer'} />
              </Form.Item>
            </Col>
            <Col
              xl={18}
              lg={16}
              sm={12}
              span={24}
              style={{ textAlignLast: 'end' }}
            >
              <Form.Item label="">
                <Button className="mr-2" onClick={download} loading={exporting}>
                  Export Customer Excel
                </Button>
                <Link to={`${APP_PREFIX_PATH}/customer/add`}>
                  <Button type="primary">Buat Customer</Button>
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
        />
      </Card>
    </LayoutContainer>
  );
};

export default Customer;
