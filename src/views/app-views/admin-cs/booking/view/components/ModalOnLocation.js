import React, { useState, useEffect } from 'react';

import _ from 'lodash';
import dayjs from 'dayjs';
import { Input } from 'antd';
import { message } from 'antd';
import { Col, Row, Tooltip } from 'antd';
import GoogleMap from 'google-map-react';
import { Form, Modal, Button } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { useAddStartServiceByTechnician } from 'services/api/booking';
import UploadAvatarImage from 'components/shared-components/UploadAvatarImage';

const Marker = ({ text }) => (
  <Tooltip title={`Location ${text}`}>
    <img alt="" className="cursor-pointer" src="/img/others/marker.png" />
  </Tooltip>
);

const ModalOnLocation = ({ serviceId, onSuccess }) => {
  const [form] = Form.useForm();
  const [locationCode, setLocationCode] = useState(null);
  const { open, onOpen, onClose } = useDisclosure();

  const getLocation = async () => {
    let locationData = null;
    if ('geolocation' in navigator) {
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });

        locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
      } catch (error) {
        console.error('Error getting location:', error);
      }
    } else {
      message.info('Geolocation is not available');
    }

    if (!locationData) {
      message.error('Please Enable Your Location');
    }

    setLocationCode(locationData);
  };

  useEffect(() => {
    if (open) getLocation();
  }, [open]);

  const latitude = locationCode?.latitude;
  const longitude = locationCode?.longitude;

  const {
    mutate: addStartServiceByTechnician,
    isPending: isPendingStartServiceByTechnician,
  } = useAddStartServiceByTechnician({
    onSuccess: () => {
      message.success('Data berhasil disimpan!');
      onSuccess();
      onClose();
    },
  });

  const onFinish = (values) => {
    const body = {
      photos: _.map(values.photos, (photo) => photo.name),
      location_log: {
        geo_latitude: latitude,
        geo_longitude: longitude,
        location: values.location,
      },
    };
    addStartServiceByTechnician({ body, service_id: serviceId });
  };

  return (
    <div>
      <Button type="primary" onClick={onOpen}>
        On Location
      </Button>
      <Modal
        footer={[
          <Button key="back" onClick={onClose}>
            {'Kembali'}
          </Button>,
          <Button
            key="save"
            type="primary"
            htmlType="submit"
            form="formOnLocation"
            loading={isPendingStartServiceByTechnician}
          >
            {'Simpan'}
          </Button>,
        ]}
        open={open}
        onCancel={onClose}
        title={<h4 className="text-primary">{'On Location'}</h4>}
      >
        <Form
          form={form}
          layout="vertical"
          id="formOnLocation"
          onFinish={onFinish}
        >
          {locationCode && (
            <div className="mb-3" style={{ width: '100%', height: '300px' }}>
              <GoogleMap
                bootstrapURLKeys={{
                  key: 'AIzaSyBcuhA_gRjA2clbn9VN5lYmCFWDb6BW0xQ',
                }}
                zoom={15}
                hoverDistance={20}
                center={[Number(latitude), Number(longitude)]}
              >
                <Marker
                  text={'wowowo'}
                  lat={Number(latitude)}
                  lng={Number(longitude)}
                />
              </GoogleMap>
            </div>
          )}
          <Row gutter={16}>
            <Col md={12} span={24}>
              <Form.Item label={'Waktu Sampai Lokasi'}>
                {dayjs().format('DD-MM-YYYY HH:mm:ss')}
              </Form.Item>
            </Col>
            <Col md={12} span={24}>
              <Form.Item label={'LAT/LONG'}>
                {latitude} , {longitude}
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="location"
                label={'Lokasi'}
                rules={FORM_RULES.REQUIRED}
              >
                <Input.TextArea placeholder="Masukan lokasi" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="photos"
                label={'Foto di Lokasi'}
                rules={FORM_RULES.REQUIRED}
              >
                <UploadAvatarImage />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default ModalOnLocation;
