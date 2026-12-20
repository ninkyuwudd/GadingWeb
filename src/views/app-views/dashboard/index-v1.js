import React from 'react';
import { useSelector } from 'react-redux';

import i18n from 'lang';
import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { Divider } from 'antd';
import { faker } from '@faker-js/faker';
import { Col, Row, Card, Table } from 'antd';
import { APP_NAME } from 'configs/AppConfig';
import { EyeOutlined } from '@ant-design/icons';
import { DATE_FORMAT_DD_MM_YYYY } from 'constants/DateConstant';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  StarFilled,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';

export const Dashboard = () => {
  const { t } = i18n;
  const name = useSelector((state) => state.auth.user?.name);

  const columns = [
    {
      dataIndex: 'booking_number',
      title: t('dashboard.upcomingService.table.columns.bookingNumber.title'),
    },
    {
      dataIndex: 'name',
      title: t('dashboard.upcomingService.table.columns.customer.title'),
    },
    {
      dataIndex: 'date',
      render: (value) => dayjs(value).format(DATE_FORMAT_DD_MM_YYYY),
      title: t('dashboard.upcomingService.table.columns.serviceDate.title'),
    },
    {
      title: t('dashboard.upcomingService.table.columns.action.title'),
      render: () => (
        <Tooltip
          title={t(
            'dashboard.upcomingService.table.columns.action.viewButton.label'
          )}
        >
          <a
            aria-label={t(
              'dashboard.upcomingService.table.columns.action.viewButton.label'
            )}
          >
            <EyeOutlined />
          </a>
        </Tooltip>
      ),
    },
  ];

  const rows = Array.from({ length: 10 }, () => ({
    key: faker.string.uuid(),
    date: faker.date.anytime(),
    name: faker.person.fullName(),
    booking_number: faker.number.int(),
  }));

  return (
    <LayoutContainer>
      <Row gutter={16}>
        <Col xxl={14} span={24}>
          <Card>
            <div className="d-flex flex-wrap justify-content-between">
              <div>
                <h2>
                  {t('dashboard.welcome.title')} {name}!
                </h2>
                <p>
                  {t('dashboard.welcome.subTitle')}
                  <br />
                  {t('dashboard.welcome.description', {
                    appName: APP_NAME,
                  })}
                </p>
              </div>
              <img
                style={{
                  width: '200px',
                }}
                className="d-none d-md-block"
                src="/img/vectors/welcome-card.svg"
              />
            </div>
          </Card>
          <Card
            title={
              <h4 className="text-primary">
                {t('dashboard.upcomingService.title')}
              </h4>
            }
          >
            <Table
              rowKey="key"
              columns={columns}
              dataSource={rows}
              pagination={false}
            />
          </Card>
        </Col>
        <Col xxl={10} span={24}>
          <Row gutter={16}>
            <Col md={12} span={24}>
              <Card>
                <h5>{t('dashboard.avgReview.title')}</h5>
                <h1 className="font-weight-bold">{4.91}</h1>
                <div className="d-flex justify-content-between">
                  <StarFilled
                    className="text-warning"
                    style={{ fontSize: '22px' }}
                  />
                  <div className="text-right text-danger">
                    <ArrowDownOutlined /> {8.21}%
                  </div>
                </div>
              </Card>
            </Col>
            <Col md={12} span={24}>
              <Card>
                <h5>{t('dashboard.avgTime.title')}</h5>
                <h1 className="font-weight-bold">{2.45}</h1>
                <div className="d-flex justify-content-between">
                  <p className="mb-0 font-weight-semibold">
                    {t('dashboard.avgTime.hours')}
                  </p>
                  <div className="text-right text-success">
                    <ArrowUpOutlined /> {14.21}%
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={24}>
              <Card
                title={
                  <h4 className="text-primary">
                    {t('dashboard.service.title')}
                  </h4>
                }
              >
                <Row gutter={[16, 16]}>
                  <Col md={11} span={24}>
                    <div className="d-flex align-items-center">
                      <img
                        width="60px"
                        className="mr-3"
                        src="/img/vectors/accepted.svg"
                      />
                      <div>
                        <h4 className="font-weight-bold mb-0">
                          {t('dashboard.service.finish')}
                        </h4>
                        <h3 className="mb-0">{95}%</h3>
                      </div>
                    </div>
                  </Col>
                  <Col md={2} span={0}>
                    <Divider type="vertical" className="h-100" />
                  </Col>
                  <Col md={11} span={24}>
                    <div className="d-flex align-items-center">
                      <img
                        width="60px"
                        className="mr-3"
                        src="/img/vectors/cancelled.svg"
                      />
                      <div>
                        <h4 className="font-weight-bold mb-0">
                          {t('dashboard.service.cancel')}
                        </h4>
                        <h3 className="mb-0">{5}%</h3>
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </LayoutContainer>
  );
};

export default Dashboard;
