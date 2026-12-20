import React from 'react';

import i18n from 'lang';
import { Tooltip } from 'antd';
import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  useGetBanners,
  useDeleteBanner,
  useUpdateBanner,
} from 'services/api/banner';
import {
  Card,
  Table,
  Space,
  Image,
  Button,
  Switch,
  message,
  Popconfirm,
  Typography,
} from 'antd';

import ModalForm from './components/ModalForm';

const BannerSetting = () => {
  const { t } = i18n;
  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();

  const { data, refetch, isFetching } = useGetBanners();
  const banners = data?.data_body?.banners ?? [];

  const { mutate: updateBanner, isPending: isPendingToggle } = useUpdateBanner({
    onSuccess: () => {
      message.success('Status banner diperbarui');
      refetch();
    },
  });

  const { mutate: deleteBanner } = useDeleteBanner({
    onSuccess: () => {
      message.success('Banner dihapus');
      refetch();
    },
  });

  const columns = [
    {
      width: 140,
      title: 'Aksi',
      render: (row) => (
        <Space>
          <a onClick={() => onSelected(row)}>Ubah</a>
          <Popconfirm
            okText="Hapus"
            cancelText="Batal"
            title="Hapus banner ini?"
            okButtonProps={{ danger: true }}
            onConfirm={() => deleteBanner({ id: row.id })}
            description="Banner akan hilang dari aplikasi."
          >
            <Tooltip title="Hapus">
              <a aria-label="Hapus" className="text-danger">
                <DeleteOutlined />
              </a>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
    {
      width: 80,
      title: 'Urutan',
      dataIndex: 'sort_order',
    },
    {
      width: 200,
      title: 'Gambar',
      dataIndex: 'image_url',
      render: (url) => (
        <Image
          src={url}
          width={180}
          height={70}
          style={{ borderRadius: 6, objectFit: 'cover' }}
        />
      ),
    },
    {
      title: 'Judul',
      dataIndex: 'title',
      render: (value) => value || '-',
    },
    {
      title: 'Link',
      dataIndex: 'link_url',
      render: (value) =>
        value ? (
          <a href={value} target="_blank" rel="noreferrer">
            {value}
          </a>
        ) : (
          '-'
        ),
    },
    {
      width: 90,
      title: 'Aktif',
      dataIndex: 'is_active',
      render: (value, row) => (
        <Switch
          onChange={(checked) =>
            updateBanner({ id: row.id, body: { is_active: checked } })
          }
          checked={!!value}
          loading={isPendingToggle}
        />
      ),
    },
  ];

  return (
    <LayoutContainer
      breadcrumbs={[t('pages.system'), t('pages.bannerSetting')]}
    >
      <Card>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
            Banner yang aktif tampil di dashboard customer pada aplikasi mobile,
            sesuai urutan. Kalau tidak ada banner aktif, aplikasi menampilkan
            banner bawaan.
          </Typography.Paragraph>
          <Button type="primary" onClick={onOpen} icon={<PlusCircleOutlined />}>
            Tambah
          </Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          pagination={false}
          scroll={{ x: 800 }}
          dataSource={banners}
          loading={isFetching}
        />
      </Card>
      <ModalForm
        open={open}
        onClose={onClose}
        onSuccess={refetch}
        selected={selected}
        isEditing={isEditing}
      />
    </LayoutContainer>
  );
};

export default BannerSetting;
