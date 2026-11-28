import React from 'react';
import { Link } from 'react-router-dom';

import i18n from 'lang';
import { Input } from 'antd';
import { Form, Button } from 'antd';
import { Col, Row, Card, Table } from 'antd';
import { useGetUser } from 'services/api/user';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import LayoutContainer from 'components/shared-components/LayoutContainer';

const Customer = () => {
  const { t } = i18n;
  const [form] = Form.useForm();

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

  const { data, isFetching } = useGetUser({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.users_paginated?.data,
    total: data?.data_body?.users_paginated?.total,
  });

  const columns = [
    {
      title: 'NO',
      dataIndex: 'number',
      render: (_, __, index) => offset + index + 1,
    },
    {
      dataIndex: 'name',
      title: 'CUSTOMER NAME',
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
    {
      title: 'ACTION',
      render: (row) => (
        <Link to={`${APP_PREFIX_PATH}/customer/${row.id}`}>{'Lihat'}</Link>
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
