import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { useGetUser } from 'services/api/user';
import { EyeOutlined } from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { PlusCircleOutlined } from '@ant-design/icons';
import { deleteUser } from 'services/api/data-deletion';
import { usePagination } from 'utils/hooks/usePaginaton';
import { useCanDelete } from 'utils/hooks/useMenuActions';
import { useGetTableData } from 'utils/hooks/useGetTableData';
import DeleteAction from 'components/shared-components/DeleteAction';
import SelectRole from 'components/shared-components/Select/SelectRole';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import { Col, Row, Form, Space, Table, Input, Button, Select } from 'antd';
import SelectBranch from 'components/shared-components/Select/SelectBranch';

import ModalForm from './components/ModalForm';
import UserImport from './components/UserImport';

const UserTab = () => {
  const [form] = Form.useForm();
  const [importOpen, setImportOpen] = useState(false);

  const keyword = Form.useWatch('keyword', form);
  const branch_id = Form.useWatch('branch_id', form);
  const role_id = Form.useWatch('role_id', form);
  const is_active = Form.useWatch('is_active', form);

  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();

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
    is_active: is_active,
    keyword: keyword || undefined,
    role_id: role_id || undefined,
    branch_id: branch_id || undefined,
  };

  const { data, refetch, isFetching } = useGetUser({
    params: filterParams,
  });

  const { rows, total } = useGetTableData({
    offset,
    data: data?.data_body?.users_paginated?.data,
    total: data?.data_body?.users_paginated?.total,
  });

  const userTypeKey = {
    ADMIN: 'Admin',
    TECH: 'Teknisi',
    CUSTOMER: 'Pelanggan',
    SUPER_ADMIN: 'Super Admin',
    HEAD_TECH: 'Kepala Teknisi',
  };

  const canDelete = useCanDelete('userSetting');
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
              name={row.name}
              label="pengguna"
              onDeleted={refetch}
              onDelete={() => deleteUser(row.id)}
            />
          )}
        </Space>
      ),
    },
    {
      title: 'No.',
      dataIndex: 'number',
    },
    {
      title: 'NAMA',
      dataIndex: 'name',
      render: (name, row) =>
        ['TECH', 'HEAD_TECH'].includes(row.type) ? (
          <Link to={`${APP_PREFIX_PATH}/technician-profile/${row.id}`}>
            {name}
          </Link>
        ) : (
          name
        ),
    },
    {
      title: 'EMAIL',
      dataIndex: 'email',
    },
    {
      title: 'NO. HP',
      dataIndex: 'mobile_number',
    },
    {
      dataIndex: 'type',
      title: 'TIPE PENGGUNA',
      render: (value) => userTypeKey[value],
    },
    {
      title: 'ROLE',
      dataIndex: 'roles',
      render: (roles) => roles?.[0]?.name_alias,
    },
    {
      title: 'CABANG',
      dataIndex: 'branches',
      render: (branches) =>
        !!branches.length > 0 &&
        branches.map((branch) => <div key={branch.id}>{branch.name} </div>),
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
  ];

  return (
    <div>
      <Form
        form={form}
        layout="vertical"
        onValuesChange={onResetPaginationChange}
      >
        <Row gutter={8} className="align-items-center">
          <Col xl={6} sm={24} md={12} span={24}>
            <Form.Item name="keyword" label="Nama Pengguna">
              <Input.Search placeholder="Masukan Pencarian" />
            </Form.Item>
          </Col>
          <Col xl={6} sm={24} md={12} span={24}>
            <Form.Item label="Cabang" name="branch_id">
              <SelectBranch allowClear />
            </Form.Item>
          </Col>
          <Col xl={6} sm={24} md={12} span={24}>
            <Form.Item label="Role" name="role_id">
              <SelectRole allowClear />
            </Form.Item>
          </Col>
          <Col xl={6} sm={24} md={12} span={24}>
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
            xl={24}
            lg={24}
            xs={24}
            md={24}
            span={24}
            style={{ textAlignLast: 'end' }}
          >
            <Button className="mr-2" onClick={() => setImportOpen(true)}>
              Import Excel
            </Button>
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
          hideOnSinglePage: true,
          showSizeChanger: false,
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
      <UserImport
        open={importOpen}
        onImported={refetch}
        onClose={() => setImportOpen(false)}
      />
    </div>
  );
};

export default UserTab;
