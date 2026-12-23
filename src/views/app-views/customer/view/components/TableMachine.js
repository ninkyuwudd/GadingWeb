import React from 'react';

import dayjs from 'dayjs';
import { EditOutlined } from '@ant-design/icons';
import { Table, Space, Button, Tooltip } from 'antd';
import { deleteCustomerMachine } from 'services/api/user';
import DeleteAction from 'components/shared-components/DeleteAction';

import PrintMachineLabelsButton from './MachineLabels';

const TableMachine = ({
  page,
  onEdit,
  canEdit,
  machines,
  onSelect,
  canDelete,
  onChanged,
  customerId,
  selectedIds,
  onPageChange,
  selectedMachineId,
  onSelectionChange,
}) => {
  const columns = [
    {
      title: 'AKSI',
      render: (_, row) => (
        <Space size="small">
          <Button type="link" onClick={() => onSelect(row)}>
            {row.id === selectedMachineId ? 'Sedang dilihat' : 'Lihat riwayat'}
          </Button>
          {/* One sticker for this machine only. */}
          <PrintMachineLabelsButton size="small" machineIds={[row.id]}>
            Cetak Label
          </PrintMachineLabelsButton>
          {canEdit && (
            <Tooltip title="Edit mesin">
              <Button
                type="link"
                aria-label="Edit mesin"
                icon={<EditOutlined />}
                onClick={() => onEdit(row)}
              />
            </Tooltip>
          )}
          {canDelete && (
            <DeleteAction
              label="mesin"
              onDeleted={onChanged}
              name={row.master_machine?.name || row.name || 'Mesin'}
              onDelete={() => deleteCustomerMachine(customerId, row.id)}
            />
          )}
        </Space>
      ),
    },
    { title: 'KODE', dataIndex: ['master_machine', 'code'] },
    {
      title: 'NAMA',
      render: (_, row) => row.master_machine?.name || row.name || '-',
    },
    {
      title: 'SERIAL NUMBER',
      dataIndex: 'serial_number',
      render: (value) => value || '-',
    },
    {
      title: 'TANGGAL PEMBELIAN',
      dataIndex: 'purchased_date',
      render: (value) => (value ? dayjs(value).format('DD-MM-YYYY') : '-'),
    },
    { title: 'JUMLAH WO', dataIndex: 'service_count' },
  ];
  return (
    <Table
      rowClassName={(row) =>
        row.id === selectedMachineId ? 'customer-machine-row--selected' : ''
      }
      rowSelection={{
        onChange: onSelectionChange,
        selectedRowKeys: selectedIds,
        preserveSelectedRowKeys: true,
      }}
      pagination={{
        current: page,
        showSizeChanger: false,
        hideOnSinglePage: true,
        onChange: onPageChange,
        total: machines?.total || 0,
        pageSize: machines?.per_page || 10,
      }}
      rowKey="id"
      size="small"
      columns={columns}
      scroll={{ x: 'max-content' }}
      dataSource={machines?.data || []}
    />
  );
};

export default TableMachine;
