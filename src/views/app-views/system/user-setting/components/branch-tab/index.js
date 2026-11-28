import React from 'react';

import dayjs from 'dayjs';
import { useGetBranch } from 'services/api/branch';
import { PlusCircleOutlined } from '@ant-design/icons';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import { Col, Row, Form, Input, Table, Select, Button } from 'antd';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';

import ModalForm from './components/ModalForm';

const BranchTab = () => {
  const [form] = Form.useForm();

  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();

  const {
    page,
    offset,
    pageSize,
    onPaginationChange,
    onResetPaginationChange,
  } = usePagination();

  const keyword = Form.useWatch('keyword', form);
  const is_active = Form.useWatch('is_active', form);

  const filterParams = {
    page,
    size: pageSize,
    is_active: is_active,
    keyword: keyword || undefined,
  };

  const { data, refetch, isFetching } = useGetBranch({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    total: data?.data_body?.users_paginated?.total,
    data: data?.data_body?.branches_paginated?.data,
  });

  const columns = [
    {
      title: 'No.',
      dataIndex: 'number',
    },
    {
      title: 'NAME',
      dataIndex: 'name',
    },
    {
      title: 'CITY',
      dataIndex: 'city',
    },
    {
      title: 'DESCRIPTION',
      dataIndex: 'description',
    },
    {
      title: 'STATUS',
      dataIndex: 'is_active',
      render: (value) => (value ? 'Aktif' : 'Nonaktif'),
    },
    {
      title: 'TGL. DIUBAH',
      dataIndex: 'updated_at',
      render: (value) => !!value && dayjs(value).format('DD-MM-YYYY'),
    },
    {
      title: 'AKSI',
      render: (row) => <a onClick={() => onSelected(row)}>{'Lihat'}</a>,
    },
  ];

  return (
    <div>
      <Form
        form={form}
        layout="vertical"
        onValuesChange={onResetPaginationChange}
      >
        <Row gutter={8} className="align-items-center">
          <Col xl={6} lg={12} sm={24} xs={24} md={24} span={24}>
            <Form.Item name="keyword" label="Nama Cabang">
              <Input.Search placeholder="Masukan Pencarian" />
            </Form.Item>
          </Col>
          <Col xl={6} lg={12} sm={24} md={24} span={24}>
            <Form.Item label="Status" name="is_active">
              <Select
                options={[
                  { value: 1, label: 'Aktif' },
                  { value: 0, label: 'Nonaktif' },
                ]}
                placeholder="pilih"
                allowClear
              />
            </Form.Item>
          </Col>
          <Col
            xl={12}
            lg={24}
            xs={24}
            md={24}
            span={24}
            style={{ textAlignLast: 'end' }}
          >
            <Button
              type="primary"
              onClick={onOpen}
              icon={<PlusCircleOutlined />}
            >
              Tambah
            </Button>
          </Col>
        </Row>
      </Form>
      <Table
        pagination={{
          total,
          pageSize,
          current: page,
          showSizeChanger: false,
          hideOnSinglePage: true,
          onChange: onPaginationChange,
        }}
        rowKey="key"
        columns={columns}
        dataSource={rows}
        loading={isFetching}
      />
      <ModalForm
        open={open}
        onClose={onClose}
        onSuccess={refetch}
        selected={selected}
        isEditing={isEditing}
      />
    </div>
  );
};

export default BranchTab;
