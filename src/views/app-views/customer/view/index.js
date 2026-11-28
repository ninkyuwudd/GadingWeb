import React from 'react';
import { useParams } from 'react-router-dom';

import i18n from 'lang';
import { Col, Row, Card, Divider } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetUserDetail } from 'services/api/user';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import TableMachine from './components/TableMachine';
import TableRepairHistory from './components/TableRepairHistory';

const CustomerView = () => {
  const { t } = i18n;
  const { id } = useParams();

  const { isFetching, data: customerDetail } = useGetUserDetail({
    user_id: id,
  });

  const customersDetail = customerDetail?.data_body?.user ?? {};

  return (
    <LayoutContainer
      goBack={`${APP_PREFIX_PATH}/customer`}
      breadcrumbs={[t('pages.customer'), t('pages.customer.view')]}
    >
      <Card loading={isFetching}>
        <h4>Data Customer</h4>
        <Row gutter={8}>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Customer Name</div>
            <p>{customersDetail?.name ? customersDetail?.name : '-'}</p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Company Name</div>
            <p>
              {customersDetail?.customer?.company_name
                ? customersDetail?.customer?.company_name
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Email</div>
            <p>{customersDetail?.email ? customersDetail?.email : '-'}</p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Phone Number</div>
            <p>
              {customersDetail?.mobile_number
                ? customersDetail?.mobile_number
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Branch</div>
            <div>
              {customersDetail?.branches?.length !== 0
                ? customersDetail?.branches?.map((item) => {
                    return item && item.length > 1 ? (
                      <div>{item.name} ,</div>
                    ) : (
                      <div>{item.name}</div>
                    );
                  })
                : '-'}
            </div>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Province</div>
            <p>
              {customersDetail?.profile?.address_province
                ? customersDetail?.profile?.address_province
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>City</div>
            <p>
              {customersDetail?.profile?.address_city
                ? customersDetail?.profile?.address_city
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>District</div>
            <p>
              {customersDetail?.profile?.address_district
                ? customersDetail?.profile?.address_district
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Sub-District</div>
            <p>
              {customersDetail?.profile?.address_village
                ? customersDetail?.profile?.address_village
                : '-'}
            </p>
          </Col>
          <Col lg={8} xl={6} sm={12} span={24}>
            <div>Zip Code</div>
            <p>
              {customersDetail?.profile?.address_postal_code
                ? customersDetail?.profile?.address_postal_code
                : '-'}
            </p>
          </Col>
          <Col lg={16} xl={12} sm={12} span={24}>
            <div>Address</div>
            <div className="d-flex">
              <p>
                {customersDetail?.profile?.address_detail
                  ? customersDetail?.profile?.address_detail
                  : '-'}
              </p>
            </div>
          </Col>
        </Row>
        <Divider dashed />
        <h4>Tipe Mesin</h4>
        <TableMachine userId={id} />
        <Divider dashed />
        <h4>Riwayat Perbaikan</h4>
        <TableRepairHistory userId={id} />
      </Card>
    </LayoutContainer>
  );
};
export default CustomerView;
