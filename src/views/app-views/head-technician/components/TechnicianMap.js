import React, { useRef, useMemo, useState, useEffect } from 'react';
import {
  useMap,
  Tooltip,
  TileLayer,
  MapContainer,
  CircleMarker,
} from 'react-leaflet';

import dayjs from 'dayjs';
import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Row,
  Col,
  Tag,
  Card,
  List,
  Alert,
  Badge,
  Button,
  Typography,
} from 'antd';

import 'leaflet/dist/leaflet.css';

// Free OpenStreetMap tiles: no account or API key needed. Fine for an
// internal page; attribution to OpenStreetMap contributors is required.
const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Indonesia, used until there is at least one technician position.
const DEFAULT_CENTER = [-2.44565, 117.8888];
const DEFAULT_ZOOM = 5;
const FOCUS_ZOOM = 15;
const FRESH_MINUTES = 30;
const STALE_MINUTES = 180;

const freshness = (recordedAt) => {
  if (!recordedAt) return { color: '#bfbfbf', label: 'Belum ada lokasi' };
  const minutes = dayjs().diff(dayjs(recordedAt), 'minute');
  if (minutes < FRESH_MINUTES) return { label: 'Baru', color: '#52c41a' };
  if (minutes < STALE_MINUTES) return { color: '#fa8c16', label: 'Agak lama' };
  return { label: 'Lama', color: '#8c8c8c' };
};

const timeAgo = (recordedAt) => {
  if (!recordedAt) return '-';
  const minutes = dayjs().diff(dayjs(recordedAt), 'minute');
  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return dayjs(recordedAt).format('DD-MM-YYYY HH:mm');
};

const MarkerTooltip = ({ technician }) => (
  <div>
    <div style={{ fontWeight: 600 }}>{technician.technician_name}</div>
    <div>Diperbarui {timeAgo(technician.recorded_at)}</div>
    {technician.accuracy_meters != null && (
      <div>Akurasi ±{Number(technician.accuracy_meters).toFixed(0)} m</div>
    )}
    {technician.active_services?.length ? (
      technician.active_services.map((item) => (
        <div key={item.service_id}>
          {item.booking_code} · {item.customer_name || '-'}
        </div>
      ))
    ) : (
      <div>Tidak ada pekerjaan aktif</div>
    )}
  </div>
);

// Fit the map to all technicians when the set of technicians changes
// (first load, branch filter), not on every 30-second refresh.
const FitToTechnicians = ({ located }) => {
  const map = useMap();
  const locatedKey = located.map((item) => item.technician_id).join(',');
  useEffect(() => {
    if (!located.length) return;
    if (located.length === 1) {
      map.setView([located[0].latitude, located[0].longitude], FOCUS_ZOOM);
      return;
    }
    map.fitBounds(
      located.map((item) => [item.latitude, item.longitude]),
      { padding: [40, 40] }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, locatedKey]);
  return null;
};

const TechnicianMap = ({ branchId }) => {
  const mapRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);

  const { data, isError, refetch, isFetching, dataUpdatedAt } = useQuery({
    refetchInterval: 30000,
    queryKey: ['technician-latest-locations', branchId],
    queryFn: () =>
      service.get('/api/v1/admin/service/technician-locations/latest', {
        params: { branch_id: branchId || undefined },
      }),
  });

  const technicians = useMemo(
    () => data?.data_body?.technicians ?? [],
    [data?.data_body?.technicians]
  );
  const located = useMemo(
    () =>
      technicians.filter(
        (item) => item.latitude != null && item.longitude != null
      ),
    [technicians]
  );

  const focusTechnician = (technician) => {
    setSelectedId(technician.technician_id);
    const map = mapRef.current;
    if (map && technician.latitude != null) {
      map.setView(
        [technician.latitude, technician.longitude],
        Math.max(map.getZoom(), FOCUS_ZOOM)
      );
    }
  };

  return (
    <Card
      extra={
        <Button
          size="small"
          loading={isFetching}
          icon={<ReloadOutlined />}
          onClick={() => refetch()}
        >
          Muat ulang
        </Button>
      }
      className="mb-4"
      title="Lokasi Teknisi"
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
        Posisi terakhir yang dikirim teknisi saat foto mulai kerja atau saat
        menekan &quot;Perbarui Lokasi Saya&quot; di aplikasi. Data dimuat ulang
        otomatis setiap 30 detik
        {dataUpdatedAt
          ? ` (terakhir ${dayjs(dataUpdatedAt).format('HH:mm:ss')})`
          : ''}
        .
      </Typography.Paragraph>
      {isError && (
        <Alert
          type="error"
          className="mb-3"
          message="Lokasi teknisi tidak dapat dimuat."
          showIcon
        />
      )}
      <Row gutter={[16, 16]}>
        <Col xl={16} span={24}>
          <div
            style={{
              zIndex: 0,
              height: 420,
              width: '100%',
              borderRadius: 10,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <MapContainer
              ref={mapRef}
              zoom={DEFAULT_ZOOM}
              center={DEFAULT_CENTER}
              style={{ width: '100%', height: '100%' }}
              scrollWheelZoom
            >
              <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
              <FitToTechnicians located={located} />
              {located.map((item) => {
                const highlighted = selectedId === item.technician_id;
                const { color } = freshness(item.recorded_at);
                return (
                  <CircleMarker
                    eventHandlers={{
                      click: () => setSelectedId(item.technician_id),
                    }}
                    pathOptions={{
                      weight: 2,
                      color: '#ffffff',
                      fillColor: color,
                      fillOpacity: 0.95,
                    }}
                    radius={highlighted ? 12 : 9}
                    center={[item.latitude, item.longitude]}
                    key={`${item.technician_id}-${highlighted}`}
                  >
                    <Tooltip
                      direction="top"
                      offset={[0, -10]}
                      permanent={highlighted}
                    >
                      <MarkerTooltip technician={item} />
                    </Tooltip>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
          <div className="mt-2" style={{ fontSize: 12 }}>
            <Badge color="#52c41a" text={`< ${FRESH_MINUTES} menit`} />
            <Badge
              color="#fa8c16"
              className="ml-3"
              text={`< ${STALE_MINUTES / 60} jam`}
            />
            <Badge
              color="#8c8c8c"
              className="ml-3"
              text={`> ${STALE_MINUTES / 60} jam`}
            />
          </div>
        </Col>
        <Col xl={8} span={24}>
          <List
            renderItem={(item) => {
              const state = freshness(item.recorded_at);
              const hasLocation = item.latitude != null;
              return (
                <List.Item
                  style={{
                    cursor: hasLocation ? 'pointer' : 'default',
                    background:
                      selectedId === item.technician_id
                        ? 'rgba(0,0,0,0.04)'
                        : undefined,
                  }}
                  onClick={() => hasLocation && focusTechnician(item)}
                >
                  <List.Item.Meta
                    title={
                      <span>
                        <Badge color={state.color} /> {item.technician_name}
                      </span>
                    }
                    description={
                      <div style={{ fontSize: 12 }}>
                        <div>
                          {hasLocation
                            ? `Diperbarui ${timeAgo(item.recorded_at)}`
                            : 'Belum pernah mengirim lokasi'}
                        </div>
                        {item.active_services?.map((service_) => (
                          <Tag className="mt-1" key={service_.service_id}>
                            {service_.booking_code}
                          </Tag>
                        ))}
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
            size="small"
            dataSource={technicians}
            loading={isFetching && !data}
            style={{ maxHeight: 440, overflow: 'auto' }}
            locale={{ emptyText: 'Belum ada teknisi di cabang ini' }}
          />
        </Col>
      </Row>
    </Card>
  );
};

export default TechnicianMap;
