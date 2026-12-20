import React from 'react';

import { Modal, Tooltip, message, Typography } from 'antd';
import { DeleteOutlined, ExclamationCircleFilled } from '@ant-design/icons';

/**
 * "Hapus" link that asks for confirmation first. The server refuses (and the
 * reason is shown) when the data is still used by unfinished bookings.
 */
const DeleteAction = ({ name, label, onDelete, onDeleted }) => {
  const confirm = () =>
    Modal.confirm({
      okText: 'Ya, hapus',
      cancelText: 'Batal',
      okButtonProps: { danger: true },
      icon: <ExclamationCircleFilled />,
      title: `Hapus ${label} "${name}"?`,
      content:
        'Data ini akan dihapus dan tidak bisa dipakai lagi. Riwayat pesanan dan laporan yang memakai data ini tetap tersimpan.',
      onOk: async () => {
        try {
          await onDelete();
          message.success(
            `${label.charAt(0).toUpperCase()}${label.slice(1)} berhasil dihapus`
          );
          onDeleted?.();
        } catch (error) {
          // The error message is already shown by the request handler.
        }
      },
    });
  return (
    <Tooltip title={`Hapus ${label}`}>
      <Typography.Link
        type="danger"
        onClick={confirm}
        aria-label={`Hapus ${label}`}
      >
        <DeleteOutlined />
      </Typography.Link>
    </Tooltip>
  );
};

export default DeleteAction;
