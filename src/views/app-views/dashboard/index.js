import { useSelector } from 'react-redux';
import ReactApexChart from 'react-apexcharts';
import React, { useState, useEffect } from 'react';

import _ from 'lodash';
import dayjs from 'dayjs';
import { Tag } from 'antd';
import { Select } from 'antd';
import { Divider } from 'antd';
import { Tooltip } from 'antd';
import { DatePicker } from 'antd';
import { Form, Table } from 'antd';
import { Col, Row, Card } from 'antd';
import GoogleMapReact from 'google-map-react';
import { useSearchUser } from 'services/api/user';
import { EnvironmentFilled } from '@ant-design/icons';
import { GOOGLE_MAPS_API_KEY } from 'configs/AppConfig';
import { useGetDashboardAnalytic } from 'services/api/dashboard';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import TechnicianStatusCard from 'components/shared-components/TechnicianStatusCard';

import QualityWorkflows from './components/QualityWorkflows';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import TechnicianLocations from './components/TechnicianLocations';

const statusOptions = [
  { value: 'pending', label: 'Menunggu', badgeColor: 'warning' },
  { value: 'accepted', label: 'Diterima', badgeColor: 'lime' },
  { label: 'Ditolak', value: 'rejected', badgeColor: 'error' },
  { value: 'on_going', label: 'Outstanding', badgeColor: 'processing' },
  { value: 'on_process', badgeColor: 'purple', label: 'Proses Perbaikan' },
  {
    badgeColor: 'cyan',
    value: 'waiting_approval',
    label: 'Persetujuan Customer',
  },
  { value: 'finish', label: 'Finish', badgeColor: 'success' },
  { value: 'cancel', label: 'Cancel', badgeColor: 'red' },
];

const Marker = ({ text }) => (
  <Tooltip title={`Location ${text}`}>
    <EnvironmentFilled className="text-primary" style={{ fontSize: '40px' }} />
  </Tooltip>
);

const googleMapsApiKey = GOOGLE_MAPS_API_KEY;

const LegacyDashboard = () => {
  const name = useSelector((state) => state.auth.user?.name);
  const userType = useSelector((state) => state.auth.user?.type);
  const user = useSelector((state) => state.auth.user);

  const isSuperAdmin = userType === 'SUPER_ADMIN';

  const [form] = Form.useForm();
  const dateRange = Form.useWatch('dateRange', form);
  const branchId = Form.useWatch('branchId', form);
  const technicianId = Form.useWatch('technicianId', form);

  const dateFrom = dateRange?.length
    ? dayjs(dateRange[0]).format('YYYY-MM-DD')
    : undefined;
  const dateTo = dateRange?.length
    ? dayjs(dateRange[1]).format('YYYY-MM-DD')
    : undefined;

  const { data: analyticResponse } = useGetDashboardAnalytic({
    params: {
      date_to: dateTo,
      date_from: dateFrom,
      branch_id: branchId || undefined,
      technician_id: technicianId || undefined,
    },
  });

  const analyticData = analyticResponse?.data_body;

  const [technicianSearchValue, setTechnicianSearchValue] = useState('');

  const { isFetching: isFetchingSearch, data: searchTechnicianResponse } =
    useSearchUser({
      params: {
        type: 'TECH',
        keyword: technicianSearchValue || undefined,
      },
    });

  const technicianOptions = _.map(
    searchTechnicianResponse?.data_body?.users,
    (item) => ({
      label: item.name,
      value: item.technician?.user_id,
    })
  );

  const markers = _.map(analyticData?.branches, (item) => ({
    lat: item.latitude,
    address: item.name,
    lng: item.longitude,
  }));

  useEffect(() => {
    if (userType === 'TECH') {
      form.setFieldsValue({ technicianId: user?.id });
    }
  }, [form, user, userType]);

  return (
    <LayoutContainer>
      <Card>
        <Row align="middle" gutter={[16, 16]}>
          <Col md={9} span={24}>
            <h3 className="mb-0 font-weight-bold">Halo {name}</h3>
            <p className="mb-0">Pantau Kinerja Secara Real-Time</p>
          </Col>
          <Col md={15} span={24}>
            <Form form={form} layout="vertical">
              <Row gutter={[16, 16]}>
                <Col md={8} span={24}>
                  <Form.Item label="Tanggal" className="mb-0" name="dateRange">
                    <DatePicker.RangePicker
                      className="w-100"
                      // disabled={!isSuperAdmin}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col md={8} span={24}>
                  <Form.Item label="Cabang" name="branchId" className="mb-0">
                    {isSuperAdmin ? (
                      <SelectBranch allowClear />
                    ) : (
                      <Select
                        options={(user?.branches || []).map((branch) => ({
                          value: branch.id,
                          label: branch.name,
                        }))}
                        placeholder="Semua cabang yang diizinkan"
                        allowClear
                      />
                    )}
                  </Form.Item>
                </Col>
                <Col md={8} span={24}>
                  <Form.Item
                    className="mb-0"
                    name="technicianId"
                    label="Nama Teknisi"
                  >
                    <Select
                      filterOption={false}
                      placeholder={'Pilih'}
                      loading={isFetchingSearch}
                      options={technicianOptions}
                      // disabled={!isSuperAdmin}
                      disabled={userType === 'TECH'}
                      onSearch={setTechnicianSearchValue}
                      allowClear
                      showSearch
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Col>
        </Row>
      </Card>
      <Card>
        <div className="d-md-flex justify-content-around align-items-center">
          <div className="text-center">
            <div>AVG Assign Teknisi</div>
            <h3 className="mb-0 font-weight-bold">
              {analyticData?.avg_assign_time || '-'}
            </h3>
          </div>
          <Divider
            type="vertical"
            style={{ height: '35px' }}
            className="d-none d-md-block"
          />
          <Divider className="d-block d-md-none" dashed />
          <div className="text-center">
            <div>AVG Durasi Service</div>
            <h3 className="mb-0 font-weight-bold">
              {analyticData?.avg_completion_time || '-'}
            </h3>
          </div>
          <Divider
            type="vertical"
            style={{ height: '35px' }}
            className="d-none d-md-block"
          />
          <Divider className="d-block d-md-none" dashed />
          <div className="text-center">
            <div>AVG ACC Booking</div>
            <h3 className="mb-0 font-weight-bold">
              {analyticData?.avg_approve_time || '-'}
            </h3>
          </div>
          <Divider
            type="vertical"
            style={{ height: '35px' }}
            className="d-none d-md-block"
          />
          <Divider className="d-block d-md-none" dashed />
          <div className="text-center">
            <div>Customer</div>
            <h3 className="mb-0 font-weight-bold d-flex align-items-center justify-content-center">
              <svg
                width="40"
                height="40"
                fill="none"
                className="mr-2"
                viewBox="0 0 50 50"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fill="#081A4A"
                  d="M33.4356 22.9583C36.8247 22.9583 39.5401 20.2224 39.5401 16.8333C39.5401 13.4441 36.8247 10.7083 33.4356 10.7083C30.0464 10.7083 27.3106 13.4441 27.3106 16.8333C27.3106 20.2224 30.0464 22.9583 33.4356 22.9583ZM17.1022 22.9583C20.4914 22.9583 23.2068 20.2224 23.2068 16.8333C23.2068 13.4441 20.4914 10.7083 17.1022 10.7083C13.713 10.7083 10.9772 13.4441 10.9772 16.8333C10.9772 20.2224 13.713 22.9583 17.1022 22.9583ZM17.1022 27.0416C12.3451 27.0416 2.81055 29.4303 2.81055 34.1874V37.2499C2.81055 38.3728 3.7293 39.2916 4.85221 39.2916H29.3522C30.4751 39.2916 31.3939 38.3728 31.3939 37.2499V34.1874C31.3939 29.4303 21.8593 27.0416 17.1022 27.0416ZM33.4356 27.0416C32.8435 27.0416 32.1697 27.0824 31.4551 27.1437C31.496 27.1641 31.5164 27.2049 31.5368 27.2253C33.8643 28.9199 35.4772 31.1862 35.4772 34.1874V37.2499C35.4772 37.9645 35.3343 38.6587 35.1097 39.2916H45.6856C46.8085 39.2916 47.7272 38.3728 47.7272 37.2499V34.1874C47.7272 29.4303 38.1926 27.0416 33.4356 27.0416Z"
                />
              </svg>
              {analyticData?.total_customers || 0}
            </h3>
          </div>
          <Divider
            type="vertical"
            style={{ height: '35px' }}
            className="d-none d-md-block"
          />
          <Divider className="d-block d-md-none" dashed />
          <div className="text-center">
            <div>AVG Review</div>
            <h3 className="mb-0 font-weight-bold d-flex align-items-center justify-content-center">
              <svg
                width="30"
                height="30"
                fill="none"
                className="mr-2"
                viewBox="0 0 30 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fill="#FFB800"
                  d="M29.6944 11.4602C29.5139 10.879 29.0335 10.4556 28.4554 10.3677L20.296 9.12755L16.6462 1.39472C16.3876 0.846823 15.8539 0.5 15.2698 0.5C14.6855 0.5 14.1519 0.846823 13.8933 1.39472L10.2437 9.12755L2.08372 10.3677C1.50557 10.4555 1.02513 10.879 0.844729 11.4602C0.66412 12.0413 0.814747 12.6791 1.23317 13.1056L7.13792 19.1246L5.74442 27.6236C5.64567 28.2258 5.88246 28.8343 6.35511 29.1935C6.62249 29.3966 6.9392 29.5 7.25744 29.5C7.5017 29.5 7.74688 29.4391 7.97159 29.3156L15.2699 25.303L22.5688 29.3156C22.7933 29.439 23.0386 29.5 23.2829 29.5H23.2875C24.1342 29.4986 24.8202 28.7805 24.8202 27.8948C24.8202 27.7716 24.8069 27.6515 24.7817 27.5361L23.4014 19.1245L29.3062 13.1056C29.7244 12.6791 29.8749 12.0413 29.6944 11.4602Z"
                />
              </svg>
              {analyticData?.avg_rating
                ? Number(analyticData?.avg_rating).toFixed(2)
                : 0}
            </h3>
          </div>
        </div>
      </Card>
      <Row gutter={[16, 16]}>
        <Col xl={10} span={24} hidden={!isSuperAdmin}>
          <h5 className="font-weight-bold">Area Service Cabang</h5>
          <div
            style={{
              width: '100%',
              height: '290px',
              overflow: 'hidden',
              borderRadius: '10px',
            }}
          >
            {googleMapsApiKey ? (
              <GoogleMapReact
                bootstrapURLKeys={{
                  key: googleMapsApiKey,
                }}
                defaultZoom={4}
                center={{ lat: -2.44565, lng: 117.8888 }}
              >
                {markers.map((marker, index) => (
                  <Marker
                    key={index}
                    lat={marker.lat}
                    lng={marker.lng}
                    text={marker.address}
                  />
                ))}
              </GoogleMapReact>
            ) : (
              <Card style={{ height: '100%', overflow: 'auto' }}>
                <p>Peta belum dikonfigurasi. Data cabang:</p>
                {_.map(analyticData?.branches, (branch) => (
                  <div key={branch.id}>
                    {branch.name}: {branch.service_count} service
                  </div>
                ))}
              </Card>
            )}
          </div>
        </Col>
        <Col span={24} hidden={isSuperAdmin}>
          <h5 className="font-weight-bold">Total Booking Service</h5>
          <Card>
            <ReactApexChart
              series={[
                {
                  name: 'Desktops',
                  data: _.map(analyticData?.services_by_days, (x) => x.count),
                },
              ]}
              options={{
                yaxis: { stepSize: 1 },
                stroke: {
                  curve: 'smooth',
                },
                dataLabels: {
                  enabled: false,
                },
                grid: {
                  strokeDashArray: [7, 2],
                  xaxis: { lines: { show: true } },
                },
                xaxis: {
                  categories: _.map(
                    analyticData?.services_by_days,
                    (x) => x.date
                  ),
                },
                chart: {
                  type: 'line',
                  toolbar: { show: false },
                  zoom: {
                    enabled: false,
                  },
                },
              }}
              type="line"
              width={'100%'}
            />
          </Card>
        </Col>
        <Col xl={7} md={12} span={24}>
          <h5 className="font-weight-bold">Total Service</h5>
          <Card
            style={{ height: '290px' }}
            className="d-flex align-items-center justify-content-center"
          >
            <ReactApexChart
              options={{
                // colors: ['#1299DA', '#6FA8B5'],
                chart: {
                  type: 'donut',
                },
                dataLabels: {
                  enabled: false,
                },
                legend: {
                  position: 'bottom',
                },
                stroke: {
                  width: 4,
                  colors: ['#fff'],
                },
                labels: _.map(
                  analyticData?.services_by_status,
                  (x) => x.status_label
                ),
              }}
              type="donut"
              width={'100%'}
              series={_.map(analyticData?.services_by_status, (x) => x.count)}
            />
          </Card>
        </Col>
        <Col xl={7} md={12} span={24}>
          <h5 className="font-weight-bold">Service by Machine Type</h5>
          <Card
            style={{ height: '290px' }}
            className="d-flex align-items-center justify-content-center"
          >
            <ReactApexChart
              options={{
                // colors: ['#6FA8B5', '#40B576', '#1299DA', '#CAA357'],
                fill: {
                  opacity: 1,
                },
                yaxis: {
                  show: false,
                },
                legend: {
                  position: 'bottom',
                },
                stroke: {
                  width: 4,
                  colors: ['#fff'],
                },
                chart: {
                  width: 380,
                  type: 'polarArea',
                },
                labels: _.map(
                  analyticData?.services_by_machine,
                  (x) => x.machine_type || ''
                ),
                plotOptions: {
                  polarArea: {
                    rings: {
                      strokeWidth: 0,
                    },
                    spokes: {
                      strokeWidth: 0,
                    },
                  },
                },
              }}
              width={'100%'}
              type="polarArea"
              series={_.map(analyticData?.services_by_machine, (x) => x.count)}
            />
          </Card>
        </Col>
        <Col xl={10} span={24} hidden={!isSuperAdmin}>
          <h5 className="font-weight-bold">Total Booking Service</h5>
          <Card>
            <ReactApexChart
              series={[
                {
                  name: 'Desktops',
                  data: _.map(analyticData?.services_by_days, (x) => x.count),
                },
              ]}
              options={{
                yaxis: { stepSize: 1 },
                stroke: {
                  curve: 'smooth',
                },
                dataLabels: {
                  enabled: false,
                },
                grid: {
                  strokeDashArray: [7, 2],
                  xaxis: { lines: { show: true } },
                },
                xaxis: {
                  categories: _.map(
                    analyticData?.services_by_days,
                    (x) => x.date
                  ),
                },
                chart: {
                  type: 'line',
                  toolbar: { show: false },
                  zoom: {
                    enabled: false,
                  },
                },
              }}
              type="line"
              width={'100%'}
            />
          </Card>
        </Col>
        <Col span={24} xl={!isSuperAdmin ? 10 : 14}>
          <h5 className="font-weight-bold">Service Masuk</h5>
          <Card>
            <Table
              columns={[
                {
                  title: 'Booking Number',
                  dataIndex: 'booking_code',
                },
                {
                  title: 'Customer',
                  dataIndex: 'customer_name',
                },
                {
                  title: 'Nama Mesin',
                  dataIndex: 'master_machine_name',
                },
                {
                  title: 'Status',
                  dataIndex: 'status_label',
                  render: (value) => {
                    const status = statusOptions.find((x) => x.value === value);
                    return (
                      <Tag color={status?.badgeColor}>
                        {status?.label || '-'}
                      </Tag>
                    );
                  },
                },
              ]}
              pagination={false}
              dataSource={analyticData?.booking_services}
            />
          </Card>
        </Col>
      </Row>
      <TechnicianLocations branchId={branchId} />
      {['ADMIN', 'HEAD_TECH'].includes(userType) && (
        <TechnicianStatusCard className="mt-3" />
      )}
      {['ADMIN', 'HEAD_TECH'].includes(userType) && (
        <Card className="mt-3" title="Komplain dan garansi">
          <QualityWorkflows
            params={{
              branch_ids: branchId ? [branchId] : undefined,
              date_to: dateTo || dayjs().format('YYYY-MM-DD'),
              date_from:
                dateFrom || dayjs().startOf('month').format('YYYY-MM-DD'),
            }}
          />
        </Card>
      )}
    </LayoutContainer>
  );
};

export const Dashboard = () => {
  const userType = useSelector((state) => state.auth.user?.type);
  return userType === 'SUPER_ADMIN' ? (
    <ExecutiveDashboard />
  ) : (
    <LegacyDashboard />
  );
};

export default Dashboard;
