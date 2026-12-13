import React, { useMemo, useEffect } from 'react';
import {
  useMap,
  Marker,
  Tooltip,
  TileLayer,
  MapContainer,
  CircleMarker,
} from 'react-leaflet';

import L from 'leaflet';
import dayjs from 'dayjs';
import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';
import { ReloadOutlined } from '@ant-design/icons';
import { Card, Alert, Button, Typography } from 'antd';

import 'leaflet/dist/leaflet.css';

// Free OpenStreetMap tiles: no account or API key needed.
const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Indonesia, used until there is at least one point.
const DEFAULT_CENTER = [-2.44565, 117.8888];
const DEFAULT_ZOOM = 5;
const FOCUS_ZOOM = 15;
const TECHNICIAN_COLOR = '#000000';
const ASSIGNED_COLOR = '#fa8c16';

const COLOR_HEX = {
  red: '#f5222d',
  blue: '#1677ff',
  green: '#52c41a',
  yellow: '#fadb14',
};

// Legend order for customers (triangles).
const CUSTOMER_STATES = [
  { key: 'green', label: 'Tidak ada pekerjaan / selesai' },
  { key: 'red', label: 'Order / menunggu teknisi datang' },
  { key: 'blue', label: 'Sedang dikerjakan' },
  { key: 'yellow', label: 'Menunggu persetujuan customer' },
];

const STATUS_LABELS = {
  pending: 'Menunggu',
  accepted: 'Diterima',
  on_going: 'Outstanding',
  on_process: 'Proses Perbaikan',
  waiting_approval: 'Persetujuan Customer',
};

const TRIANGLE_PATH = 'M12 2 L22 21 L2 21 Z';

const triangleIcon = (color) =>
  L.divIcon({
    className: '',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"><path d="${TRIANGLE_PATH}" fill="${color}" stroke="#1f1f1f" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  });

const timeAgo = (recordedAt) => {
  if (!recordedAt) return '-';
  const minutes = dayjs().diff(dayjs(recordedAt), 'minute');
  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return dayjs(recordedAt).format('DD-MM-YYYY HH:mm');
};

const Shape = ({ shape, color }) => (
  <svg width="14" height="14" viewBox="0 0 24 24">
    {shape === 'triangle' ? (
      <path
        fill={color}
        stroke="#1f1f1f"
        strokeWidth="1.5"
        d={TRIANGLE_PATH}
        strokeLinejoin="round"
      />
    ) : (
      <circle
        r="9"
        cx="12"
        cy="12"
        fill={color}
        strokeWidth="2"
        stroke="#ffffff"
      />
    )}
  </svg>
);

const LegendItem = ({ shape, color, label, count }) => (
  <span style={{ gap: 6, alignItems: 'center', display: 'inline-flex' }}>
    <Shape shape={shape} color={color} />
    {label}: <b>{count ?? 0}</b>
  </span>
);

const CustomerTooltip = ({ customer }) => (
  <div>
    <div style={{ fontWeight: 600 }}>{customer.name}</div>
    {customer.address && <div>{customer.address}</div>}
    {customer.mobile_number && <div>{customer.mobile_number}</div>}
    {customer.services?.length ? (
      customer.services.map((item) => (
        <div key={item.service_id}>
          {item.booking_code} · {STATUS_LABELS[item.status] || item.status}
          {item.technician_name ? ` · ${item.technician_name}` : ''}
        </div>
      ))
    ) : (
      <div>Tidak ada pekerjaan aktif</div>
    )}
  </div>
);

const TechnicianTooltip = ({ technician }) => (
  <div>
    <div style={{ fontWeight: 600 }}>{technician.name}</div>
    <div>
      {technician.status === 'assigned'
        ? `Ditugaskan, menuju lokasi (${technician.booking_codes.join(', ')})`
        : 'Tidak ada pekerjaan'}
    </div>
    <div>Lokasi terakhir {timeAgo(technician.recorded_at)}</div>
  </div>
);

// Fit the map to all points when they change (first load, branch filter).
const FitToPoints = ({ points }) => {
  const map = useMap();
  const pointsKey = points.map((point) => point.join(',')).join('|');
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) {
      map.setView(points[0], FOCUS_ZOOM);
      return;
    }
    map.fitBounds(points, { padding: [40, 40] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, pointsKey]);
  return null;
};

/**
 * Dashboard map: customers as triangles coloured by their booking state and
 * technicians as black circles (only while they have no job; a busy
 * technician is represented by the customer's blue triangle).
 */
const OperationsMap = ({ branchId }) => {
  const { data, isError, refetch, isFetching, dataUpdatedAt } = useQuery({
    refetchInterval: 30000,
    queryKey: ['map-overview', branchId],
    queryFn: () =>
      service.get('/api/v1/admin/service/map-overview', {
        params: { branch_id: branchId || undefined },
      }),
  });

  const body = data?.data_body;
  const customers = useMemo(() => body?.customers ?? [], [body?.customers]);
  const technicians = useMemo(
    () => body?.technicians ?? [],
    [body?.technicians]
  );
  const points = useMemo(
    () =>
      [...customers, ...technicians].map((item) => [
        item.latitude,
        item.longitude,
      ]),
    [customers, technicians]
  );
  const customerSummary = body?.summary?.customers ?? {};
  const technicianSummary = body?.summary?.technicians ?? {};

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
      title="Peta Customer & Teknisi"
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
        ▲ Customer sesuai status pekerjaannya. ● Teknisi: hitam bila tidak ada
        pekerjaan, oranye bila sudah ditugaskan tetapi belum tiba (lokasi
        dikirim saat membuka aplikasi dan kira-kira setiap jam). Teknisi yang
        sedang mengerjakan atau menunggu persetujuan customer tidak
        ditampilkan. Dimuat ulang otomatis setiap 30 detik
        {dataUpdatedAt
          ? ` (terakhir ${dayjs(dataUpdatedAt).format('HH:mm:ss')})`
          : ''}
        .
      </Typography.Paragraph>
      {isError && (
        <Alert
          type="error"
          className="mb-3"
          message="Data peta tidak dapat dimuat."
          showIcon
        />
      )}
      <div
        className="mb-2"
        style={{ gap: 16, fontSize: 13, display: 'flex', flexWrap: 'wrap' }}
      >
        {CUSTOMER_STATES.map((state) => (
          <LegendItem
            key={state.key}
            shape="triangle"
            label={state.label}
            color={COLOR_HEX[state.key]}
            count={customerSummary[state.key]}
          />
        ))}
      </div>
      <div
        className="mb-3"
        style={{ gap: 16, fontSize: 13, display: 'flex', flexWrap: 'wrap' }}
      >
        <LegendItem
          shape="circle"
          color={TECHNICIAN_COLOR}
          count={technicianSummary.idle}
          label="Teknisi tidak ada pekerjaan"
        />
        <LegendItem
          shape="circle"
          color={ASSIGNED_COLOR}
          label="Teknisi ditugaskan"
          count={technicianSummary.assigned}
        />
        <span>
          Teknisi sedang mengerjakan: <b>{technicianSummary.busy ?? 0}</b>
        </span>
        <span>
          Total teknisi: <b>{technicianSummary.total ?? 0}</b>
        </span>
        {customerSummary.without_location > 0 && (
          <Typography.Text type="secondary">
            {customerSummary.without_location} customer belum punya titik lokasi
          </Typography.Text>
        )}
        {technicianSummary.idle_without_location > 0 && (
          <Typography.Text type="secondary">
            {technicianSummary.idle_without_location} teknisi belum pernah
            mengirim lokasi
          </Typography.Text>
        )}
      </div>
      <div
        style={{
          zIndex: 0,
          height: 460,
          width: '100%',
          borderRadius: 10,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <MapContainer
          zoom={DEFAULT_ZOOM}
          center={DEFAULT_CENTER}
          style={{ width: '100%', height: '100%' }}
          scrollWheelZoom
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
          <FitToPoints points={points} />
          {customers.map((item) => (
            <Marker
              key={item.customer_id}
              icon={triangleIcon(COLOR_HEX[item.color])}
              position={[item.latitude, item.longitude]}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <CustomerTooltip customer={item} />
              </Tooltip>
            </Marker>
          ))}
          {technicians.map((item) => (
            <CircleMarker
              pathOptions={{
                weight: 2,
                color: '#ffffff',
                fillOpacity: 0.95,
                fillColor:
                  item.status === 'assigned'
                    ? ASSIGNED_COLOR
                    : TECHNICIAN_COLOR,
              }}
              radius={8}
              key={item.technician_id}
              center={[item.latitude, item.longitude]}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <TechnicianTooltip technician={item} />
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </Card>
  );
};

export default OperationsMap;
