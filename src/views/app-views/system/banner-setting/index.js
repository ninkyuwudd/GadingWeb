import React from 'react';

import i18n from 'lang';
import { PlusCircleOutlined } from '@ant-design/icons';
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

  const { data, isFetching, refetch } = useGetBanners();
  const banners = data?.data_body?.banners ?? [];

  const { mutate: updateBanner, isPending: isPendingToggle } =
    useUpdateBanner({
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
      title: 'Urutan',
      dataIndex: 'sort_order',
      width: 80,
    },
    {
      title: 'Gambar',
      dataIndex: 'image_url',
      width: 200,
      render: (url) => (
        <Image
          src={url}
          width={180}
          height={70}
          style={{ objectFit: 'cover', borderRadius: 6 }}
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
      title: 'Aktif',
      dataIndex: 'is_active',
      width: 90,
      render: (value, row) => (
        <Switch
          checked={!!value}
          loading={isPendingToggle}
          onChange={(checked) =>
            updateBanner({ id: row.id, body: { is_active: checked } })
          }
        />
      ),
    },
    {
      title: 'Aksi',
      width: 140,
      render: (row) => (
        <Space>
          <a onClick={() => onSelected(row)}>Ubah</a>
          <Popconfirm
            title="Hapus banner ini?"
            description="Banner akan hilang dari aplikasi."
            okText="Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
            onConfirm={() => deleteBanner({ id: row.id })}
          >
            <a className="text-danger">Hapus</a>
          </Popconfirm>
        </Space>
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
            Banner yang aktif tampil di dashboard customer pada aplikasi
            mobile, sesuai urutan. Kalau tidak ada banner aktif, aplikasi
            menampilkan banner bawaan.
          </Typography.Paragraph>
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={onOpen}>
            Tambah
          </Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={banners}
          loading={isFetching}
          pagination={false}
          scroll={{ x: 800 }}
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
