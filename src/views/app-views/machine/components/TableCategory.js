import React from 'react';

import _ from 'lodash';
import { Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { PlusCircleOutlined } from '@ant-design/icons';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useGetCategoryMachine } from 'services/api/machine';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import { Row, Col, Form, Input, Table, Select, Button } from 'antd';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';

import CategoryMachineForm from './CategoryMachineForm';

const TableCategory = () => {
  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();
  const [form] = Form.useForm();

  const search = Form.useWatch('search', form);
  const is_active = Form.useWatch('is_active', form);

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
    search: search || undefined,
    is_active: _.isBoolean(is_active) ? (is_active ? true : false) : undefined,
  };

  const {
    data,
    isFetching,
    refetch: onRefetch,
  } = useGetCategoryMachine({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.machine_categories_paginated?.data,
    total: data?.data_body?.machine_categories_paginated?.total,
  });

  const columns = [
    {
      title: 'AKSI',
      render: (row) => (
        <Tooltip title="Lihat">
          <a aria-label="Lihat" onClick={() => onSelected(row)}>
            <EyeOutlined />
          </a>
        </Tooltip>
      ),
    },
    {
      title: 'NAMA',
      dataIndex: 'name',
    },
    {
      title: 'STATUS',
      dataIndex: 'is_active',
      render: (value) => (value ? 'Aktif' : 'Tidak Aktif'),
    },
  ];

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        onValuesChange={onResetPaginationChange}
      >
        <Row gutter={16} align="bottom">
          <Col xl={8} lg={12} sm={12} span={24}>
            <Form.Item label="Nama" name="search">
              <Input placeholder={'Masukan Pencarian'} />
            </Form.Item>
          </Col>
          <Col xl={8} lg={12} sm={12} span={24}>
            <Form.Item name="is_active" label={'Status'}>
              <Select
                options={[
                  { value: true, label: 'Aktif' },
                  { value: false, label: 'Tidak Aktif' },
                ]}
                placeholder="pilih"
                allowClear
              />
            </Form.Item>
          </Col>
          <Col
            xl={8}
            lg={12}
            sm={12}
            span={24}
            style={{ textAlignLast: 'end' }}
          >
            <Form.Item>
              <Button
                onClick={() => {
                  onOpen();
                }}
                type="primary"
                icon={<PlusCircleOutlined />}
              >
                Tambah Kategori
              </Button>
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
        size="small"
        columns={columns}
        dataSource={rows}
        loading={isFetching}
      />
      <CategoryMachineForm
        open={open}
        onClose={onClose}
        selected={selected}
        onRefetch={onRefetch}
        isEditing={isEditing}
      />
    </>
  );
};
export default TableCategory;
