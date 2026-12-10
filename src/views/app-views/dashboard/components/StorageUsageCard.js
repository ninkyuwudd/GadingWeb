import React, { useState } from 'react';

import dayjs from 'dayjs';
import service from 'auth/FetchInterceptor';
import { ReloadOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Col,
  Row,
  Card,
  Alert,
  Button,
  Progress,
  Statistic,
  Typography,
} from 'antd';

const formatBytes = (bytes) => {
  if (bytes == null) return '-';
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
};

// Photo storage indicator for the Super Admin dashboard: where photos are
// stored on the server, how much space they use, and (optionally) the limit.
const StorageUsageCard = () => {
  const queryClient = useQueryClient();
  const [reloading, setReloading] = useState(false);
  const { data, isFetching } = useQuery({
    queryKey: ['storage-usage'],
    queryFn: () => service.get('/api/v1/admin/storage-usage'),
  });
  // "Hitung ulang": ask the server to recalculate (skips its 10-minute
  // cache) and put the fresh answer into the same query.
  const reload = async () => {
    setReloading(true);
    try {
      const fresh = await service.get('/api/v1/admin/storage-usage', {
        params: { refresh: 1 },
      });
      queryClient.setQueryData(['storage-usage'], fresh);
    } finally {
      setReloading(false);
    }
  };

  const storage = data?.data_body?.storage;
  const limit = storage?.limit_bytes;
  const percent = limit
    ? Math.min(100, Math.round((storage.photo_bytes / limit) * 100))
    : null;

  return (
    <Card
      extra={
        <Button
          size="small"
          onClick={reload}
          icon={<ReloadOutlined />}
          loading={isFetching || reloading}
        >
          Hitung ulang
        </Button>
      }
      className="mt-4"
      title="Penyimpanan Foto"
    >
      {!storage ? (
        <Typography.Text type="secondary">Memuat…</Typography.Text>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            <Col md={6} span={12}>
              <Statistic
                title="Total foto"
                value={formatBytes(storage.photo_bytes)}
              />
            </Col>
            <Col md={6} span={12}>
              <Statistic title="Jumlah file" value={storage.photo_count} />
            </Col>
            <Col md={6} span={12}>
              <Statistic
                title="Rata-rata per foto"
                value={formatBytes(storage.average_bytes)}
              />
            </Col>
            <Col md={6} span={12}>
              <Statistic
                title="Sisa ruang disk server"
                value={formatBytes(storage.disk_free_bytes)}
              />
            </Col>
          </Row>
          <div className="mt-3">
            {limit ? (
              <>
                <Typography.Text>
                  Batas: {formatBytes(limit)} · terpakai {percent}%
                </Typography.Text>
                <Progress
                  percent={percent}
                  status={percent >= 90 ? 'exception' : 'normal'}
                />
              </>
            ) : (
              <Alert
                type="info"
                message="Batas maksimal penyimpanan foto belum ditentukan (UPLOAD_PHOTO_LIMIT_MB di .env server)."
                showIcon
              />
            )}
          </div>
          <Typography.Paragraph
            type="secondary"
            className="mt-3 mb-0"
            style={{ fontSize: 12 }}
          >
            Lokasi: <code>{storage.location}</code> · Foto baru otomatis
            diperkecil ke maks. {storage.image_max_px}px, kualitas{' '}
            {storage.image_quality}% · Dihitung{' '}
            {dayjs(storage.calculated_at).format('DD-MM-YYYY HH:mm')}
          </Typography.Paragraph>
        </>
      )}
    </Card>
  );
};

export default StorageUsageCard;
