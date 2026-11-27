import React from 'react';

import { Col, Row, Form } from 'antd';

const TechnicianInformation = () => {
  return (
    <Form layout="vertical">
      <h4 className="text-primary">Informasi Teknisi</h4>
      <Row gutter={16} align="bottom">
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Nama Teknisi'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'No. Telp'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Waktu Sampai Lokasi'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Lokasi'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'LAT/LONG'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Foto Dilokasi'}>{'___'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Review Customer'}>{'___'}</Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default TechnicianInformation;
