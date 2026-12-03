import React, { useMemo, useRef, useState, useEffect } from 'react';

import dayjs from 'dayjs';
import GoogleMapReact from 'google-map-react';
import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';
import { GOOGLE_MAPS_API_KEY } from 'configs/AppConfig';
import { EnvironmentFilled, ReloadOutlined } from '@ant-design/icons';
import {
  Row,
  Col,
  Tag,
  Card,
  List,
  Alert,
  Badge,
  Button,
  Tooltip,
  Typography,
} from 'antd';

// Indonesia, used until there is at least one technician position.
const DEFAULT_CENTER = { lat: -2.44565, lng: 117.8888 };
const DEFAULT_ZOOM = 5;
const FRESH_MINUTES = 30;
const STALE_MINUTES = 180;

const freshness = (recordedAt) => {
  if (!recordedAt) return { color: '#bfbfbf', label: 'Belum ada lokasi' };
  const minutes = dayjs().diff(dayjs(recordedAt), 'minute');
  if (minutes < FRESH_MINUTES) return { color: '#52c41a', label: 'Baru' };
  if (minutes < STALE_MINUTES) return { color: '#fa8c16', label: 'Agak lama' };
  return { color: '#8c8c8c', label: 'Lama' };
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

// google-map-react positions children by their lat/lng props.
const TechnicianMarker = ({ technician, highlighted }) => (
  <Tooltip
    title={<MarkerTooltip technician={technician} />}
    open={highlighted || undefined}
  >
    <div
      style={{
        cursor: 'pointer',
        position: 'absolute',
        transform: 'translate(-50%, -100%)',
      }}
    >
      <EnvironmentFilled
        style={{
          fontSize: highlighted ? 40 : 32,
          color: freshness(technician.recorded_at).color,
          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,.35))',
        }}
      />
    </div>
  </Tooltip>
);

const TechnicianMap = ({ branchId }) => {
  const mapRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);

  const { data, isError, isFetching, refetch, dataUpdatedAt } = useQuery({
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

  // Fit the map to all technicians when the set of technicians changes
  // (first load, branch filter), not on every 30-second refresh.
  const locatedKey = located.map((item) => item.technician_id).join(',');
  const fitToTechnicians = () => {
    const { map, maps } = mapRef.current || {};
    if (!map || !maps || !located.length) return;
    if (located.length === 1) {
      map.setCenter({ lat: located[0].latitude, lng: located[0].longitude });
      map.setZoom(14);
      return;
    }
    const bounds = new maps.LatLngBounds();
    located.forEach((item) =>
      bounds.extend({ lat: item.latitude, lng: item.longitude })
    );
    map.fitBounds(bounds, 60);
  };
  useEffect(() => {
    fitToTechnicians();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locatedKey]);

  const focusTechnician = (technician) => {
    setSelectedId(technician.technician_id);
    const { map } = mapRef.current || {};
    if (map && technician.latitude != null) {
      map.panTo({ lat: technician.latitude, lng: technician.longitude });
      if (map.getZoom() < 14) map.setZoom(14);
    }
  };

  return (
    <Card
      className="mb-4"
      title="Lokasi Teknisi"
      extra={
        <Button
          size="small"
          icon={<ReloadOutlined />}
          loading={isFetching}
          onClick={() => refetch()}
        >
          Muat ulang
        </Button>
      }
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
          showIcon
          type="error"
          className="mb-3"
          message="Lokasi teknisi tidak dapat dimuat."
        />
      )}
      <Row gutter={[16, 16]}>
        <Col xl={16} span={24}>
          <div
            style={{
              height: 420,
              width: '100%',
              borderRadius: 10,
              overflow: 'hidden',
            }}
          >
            {GOOGLE_MAPS_API_KEY ? (
              <GoogleMapReact
                bootstrapURLKeys={{ key: GOOGLE_MAPS_API_KEY }}
                defaultCenter={DEFAULT_CENTER}
                defaultZoom={DEFAULT_ZOOM}
                yesIWantToUseGoogleMapApiInternals
                onGoogleApiLoaded={({ map, maps }) => {
                  mapRef.current = { map, maps };
                  fitToTechnicians();
                }}
                onChildClick={(key) => setSelectedId(key)}
              >
                {located.map((item) => (
                  <TechnicianMarker
                    key={item.technician_id}
                    lat={item.latitude}
                    lng={item.longitude}
                    technician={item}
                    highlighted={selectedId === item.technician_id}
                  />
                ))}
              </GoogleMapReact>
            ) : (
              <Alert
                showIcon
                type="warning"
                style={{ height: '100%' }}
                message="Peta belum dikonfigurasi"
                description="Isi REACT_APP_GOOGLE_MAPS_API_KEY di file .env web, lalu jalankan ulang atau build ulang aplikasi web. Daftar lokasi teknisi tetap tersedia di samping."
              />
            )}
          </div>
          <div className="mt-2" style={{ fontSize: 12 }}>
            <Badge color="#52c41a" text={`< ${FRESH_MINUTES} menit`} />
            <Badge
              className="ml-3"
              color="#fa8c16"
              text={`< ${STALE_MINUTES / 60} jam`}
            />
            <Badge
              className="ml-3"
              color="#8c8c8c"
              text={`> ${STALE_MINUTES / 60} jam`}
            />
          </div>
        </Col>
        <Col xl={8} span={24}>
          <List
            size="small"
            loading={isFetching && !data}
            dataSource={technicians}
            locale={{ emptyText: 'Belum ada teknisi di cabang ini' }}
            style={{ maxHeight: 440, overflow: 'auto' }}
            renderItem={(item) => {
              const state = freshness(item.recorded_at);
              const hasLocation = item.latitude != null;
              return (
                <List.Item
                  onClick={() => hasLocation && focusTechnician(item)}
                  style={{
                    cursor: hasLocation ? 'pointer' : 'default',
                    background:
                      selectedId === item.technician_id
                        ? 'rgba(0,0,0,0.04)'
                        : undefined,
                  }}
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
                          <Tag key={service_.service_id} className="mt-1">
                            {service_.booking_code}
                          </Tag>
                        ))}
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
          />
        </Col>
      </Row>
    </Card>
  );
};

export default TechnicianMap;
