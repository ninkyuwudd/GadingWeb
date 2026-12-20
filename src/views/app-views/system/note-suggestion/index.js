import React, { useState } from 'react';

import i18n from 'lang';
import { Tooltip } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import {
  Card,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Button,
  message,
  Popconfirm,
  Typography,
} from 'antd';
import {
  useGetNoteSuggestions,
  useSaveNoteSuggestion,
  useDeleteNoteSuggestion,
  useReorderNoteSuggestions,
} from 'services/api/note-suggestion';

const NoteSuggestionSetting = () => {
  const { t } = i18n;
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [editing, setEditing] = useState(null);
  const { data, refetch, isFetching } = useGetNoteSuggestions();
  const suggestions = data?.data_body?.suggestions ?? [];
  const onError = (error) =>
    message.error(error?.response?.data?.message || 'Gagal menyimpan saran');

  const { mutate: save, isPending: isSaving } = useSaveNoteSuggestion({
    onError,
    onSuccess: () => {
      message.success('Saran tersimpan');
      form.resetFields();
      setEditing(null);
      refetch();
    },
  });
  const { mutate: remove } = useDeleteNoteSuggestion({
    onError,
    onSuccess: () => {
      message.success('Saran dihapus');
      refetch();
    },
  });
  const { mutate: reorder, isPending: isReordering } =
    useReorderNoteSuggestions({ onError, onSuccess: () => refetch() });

  const move = (index, step) => {
    const ids = suggestions.map((item) => item.id);
    const target = index + step;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder({ ids });
  };
  const openEdit = (row) => {
    editForm.setFieldsValue({ label: row.label });
    setEditing(row);
  };

  const columns = [
    {
      width: 220,
      title: 'Aksi',
      render: (row, _, index) => (
        <Space>
          <Button
            size="small"
            aria-label="Naikkan"
            icon={<ArrowUpOutlined />}
            onClick={() => move(index, -1)}
            disabled={index === 0 || isReordering}
          />
          <Button
            size="small"
            aria-label="Turunkan"
            icon={<ArrowDownOutlined />}
            onClick={() => move(index, 1)}
            disabled={index === suggestions.length - 1 || isReordering}
          />
          <a onClick={() => openEdit(row)}>Ubah</a>
          <Popconfirm
            okText="Hapus"
            cancelText="Batal"
            title="Hapus saran ini?"
            okButtonProps={{ danger: true }}
            onConfirm={() => remove({ id: row.id })}
          >
            <Tooltip title="Hapus">
              <Typography.Link type="danger" aria-label="Hapus">
                <DeleteOutlined />
              </Typography.Link>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
    { dataIndex: 'label', title: 'Saran catatan' },
  ];

  return (
    <LayoutContainer
      breadcrumbs={[t('pages.system'), t('pages.noteSuggestionSetting')]}
    >
      <Card>
        <Typography.Paragraph type="secondary">
          Saran ini muncul sebagai pilihan cepat saat admin mengisi catatan
          ketika menerima pesanan, di web maupun di aplikasi. Urutan di tabel
          sama dengan urutan yang tampil.
        </Typography.Paragraph>
        <Form
          form={form}
          layout="inline"
          style={{ marginBottom: 16 }}
          onFinish={(values) => save({ label: values.label })}
        >
          <Form.Item
            name="label"
            style={{ flex: 1, minWidth: 240 }}
            rules={[{ required: true, whitespace: true, message: 'Isi saran' }]}
          >
            <Input maxLength={100} placeholder="Contoh: Teknisi datang sore" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={isSaving}>
            Tambah
          </Button>
        </Form>
        <Table
          rowKey="id"
          columns={columns}
          pagination={false}
          loading={isFetching}
          dataSource={suggestions}
        />
      </Card>
      <Modal
        okText="Simpan"
        open={!!editing}
        title="Ubah saran"
        confirmLoading={isSaving}
        onOk={() => editForm.submit()}
        onCancel={() => setEditing(null)}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={(values) => save({ id: editing?.id, label: values.label })}
        >
          <Form.Item
            name="label"
            label="Saran"
            rules={[{ required: true, whitespace: true, message: 'Isi saran' }]}
          >
            <Input maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>
    </LayoutContainer>
  );
};

export default NoteSuggestionSetting;
