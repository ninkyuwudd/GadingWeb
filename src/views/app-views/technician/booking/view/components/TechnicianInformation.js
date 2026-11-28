import React from 'react';

import dayjs from 'dayjs';
import { Col, Row, Form, Image, Space } from 'antd';

const TechnicianInformation = ({ bookingDetail = {} }) => {
  const data = bookingDetail.technician;
  return (
    <Form layout="vertical">
      <h4 className="text-primary">Informasi Teknisi</h4>
      <Row gutter={16} align="bottom">
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Nama Teknisi'}>
            <b>{data.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'No. Telp'}>
            <b>{data.mobile_number || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Waktu Sampai Lokasi'}>
            <b>
              {data.arrive_datetime
                ? dayjs(data.arrive_datetime).format('DD-MM-YYYY HH:mm:ss')
                : '-'}
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Lokasi'}>
            <b>{data.location || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'LAT/LONG'}>
            <b>
              {data.geo_latitude || '-'},{data.geo_longitude || '-'}
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Foto Dilokasi'}>
            <Space>
              {data.processing_photos?.length
                ? data.processing_photos?.map((item, index) => (
                    <Image
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                      }}
                      alt=""
                      key={index}
                      className="rounded"
                      src={item.image_path_full}
                    />
                  ))
                : '-'}
            </Space>
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label={'Review Customer'}>
            <div>
              <b>{bookingDetail.reviews?.[0]?.review || '-'}</b>
            </div>
            <div>
              Rating: <b>{bookingDetail.reviews?.[0]?.rating || '-'}/5</b>
            </div>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default TechnicianInformation;
