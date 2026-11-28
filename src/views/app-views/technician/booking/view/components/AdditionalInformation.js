import React from 'react';

import dayjs from 'dayjs';
import { Col, Row, Form } from 'antd';

const AdditionalInformation = ({ bookingDetail }) => {
  return (
    <Form layout="vertical">
      <Row gutter={16} align="bottom">
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Admin CS'}>
            <b>{bookingDetail.approved_by_user?.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Kepala Teknisi'}>
            <b>{bookingDetail.assigned_by_user?.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Teknisi'}>
            <b>{bookingDetail.technician?.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Tgl. Selesai'}>
            <b>
              {bookingDetail.detail?.finish_datetime
                ? dayjs(bookingDetail.detail.finish_datetime).format(
                    'DD-MM-YYYY HH:mm'
                  )
                : '-'}
            </b>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default AdditionalInformation;
