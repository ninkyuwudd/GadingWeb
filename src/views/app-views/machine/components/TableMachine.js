import React, { useState } from 'react';

import _ from 'lodash';
import Utils from 'utils';
import { Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { PlusCircleOutlined } from '@ant-design/icons';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useCanDelete } from 'utils/hooks/useMenuActions';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import { deleteMasterMachine } from 'services/api/data-deletion';
import DeleteAction from 'components/shared-components/DeleteAction';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import { useGetAllMachine, useGetCategoryMachine } from 'services/api/machine';
import {
  Row,
  Col,
  Form,
  // Spin,
  Input,
  Table,
  Space,
  Select,
  Button,
  // Pagination,
} from 'antd';

import MachineAdd from './MachineForm';
import MachineImport from './MachineImport';

const TableMachine = () => {
  const [importOpen, setImportOpen] = useState(false);
  const queryClient = useQueryClient();
  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();
  const [form] = Form.useForm();
  const search = Form.useWatch('search', form);
  const machine_category_id = Form.useWatch('machine_category_id', form);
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
    machine_category_id: machine_category_id || undefined,
    is_active: _.isBoolean(is_active) ? (is_active ? true : false) : undefined,
  };

  const {
    data,
    isFetching,
    refetch: onRefetch,
  } = useGetAllMachine({
    params: filterParams,
  });

  // const [pageCategory, setPageCategory] = useState(1);
  // const [pageSizeCategory, setPageSizeCategory] = useState(10);
  const { data: dataCategory } = useGetCategoryMachine({
    params: { size: 99999, is_active: true },
  });

  const optionsCategory = _.map(
    dataCategory?.data_body?.machine_categories_paginated?.data,
    (item) => ({
      value: item.id,
      label: item.name,
    })
  );

  // const handlePaginationChange = (page) => {
  //   setPageCategory(page);
  //   setPageSizeCategory(10);
  // };
  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.master_machine_paginated?.data,
    total: data?.data_body?.master_machine_paginated?.total,
  });

  const canDelete = useCanDelete('machine');
  const columns = [
    {
      title: 'AKSI',
      render: (row) => (
        <Space>
          <Tooltip title="Lihat">
            <a aria-label="Lihat" onClick={() => onSelected(row)}>
              <EyeOutlined />
            </a>
          </Tooltip>
          {canDelete && (
            <DeleteAction
              label="mesin"
              name={row.name}
              onDeleted={onRefetch}
              onDelete={() => deleteMasterMachine(row.id)}
            />
          )}
        </Space>
      ),
    },
    {
      title: 'KODE',
      dataIndex: 'code',
    },
    {
      title: 'NAMA',
      dataIndex: 'name',
    },
    {
      title: 'KATEGORI',
      dataIndex: ['machine_category', 'name'],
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
          <Col lg={8} xl={6} sm={12} span={24}>
            <Form.Item name="search" label="Kode & Nama">
              <Input placeholder={'Masukan Pencarian'} />
            </Form.Item>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <Form.Item label="Kategori" name="machine_category_id">
              <Select
                placeholder="pilih"
                options={optionsCategory}
                filterOption={Utils.filterOption}
                showSearch
                allowClear
              />
              {/* <Select
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <div style={{ textAlign: 'center' }}>
                      <Pagination
                        total={
                          dataCategory?.data_body?.machine_categories_paginated
                            ?.total || 0
                        }
                        current={pageCategory}
                        pageSize={pageSizeCategory}
                        style={{ fontSize: '9pt' }}
                        onChange={handlePaginationChange}
                        simple
                      />
                    </div>
                  </>
                )}
                placeholder="Select an item"
                notFoundContent={isLoading ? <Spin size="small" style={{textAlignLast:"center"}} /> : 'No data'}
                allowClear
              >
                {optionsCategory.map((item) => (
                  <option key={item.id} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select> */}
            </Form.Item>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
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
          <Col lg={8} xl={6} sm={12} span={24} style={{ textAlignLast: 'end' }}>
            <Form.Item>
              <Button className="mr-2" onClick={() => setImportOpen(true)}>
                Import Excel
              </Button>
              <Button
                onClick={() => {
                  onOpen();
                }}
                type="primary"
                icon={<PlusCircleOutlined />}
              >
                Tambah Mesin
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
      <MachineAdd
        open={open}
        onClose={onClose}
        selected={selected}
        onRefetch={onRefetch}
        isEditing={isEditing}
        optionsCategory={optionsCategory}
      />
      <MachineImport
        onImported={() => {
          onRefetch();
          queryClient.invalidateQueries({ queryKey: ['get-category'] });
        }}
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </>
  );
};
export default TableMachine;
