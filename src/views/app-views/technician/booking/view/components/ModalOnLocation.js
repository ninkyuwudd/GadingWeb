import React, { useState, useEffect } from 'react';

import _ from 'lodash';
import dayjs from 'dayjs';
import { Input } from 'antd';
import { message } from 'antd';
import { Col, Row, Tooltip } from 'antd';
import GoogleMap from 'google-map-react';
import { Form, Modal, Button } from 'antd';
import { GOOGLE_MAPS_API_KEY } from 'configs/AppConfig';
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
    setLocationCode(null);
    if ('geolocation' in navigator) {
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            maximumAge: 0,
            timeout: 15000,
            enableHighAccuracy: true,
          });
        });

        locationData = {
          latitude: position.coords.latitude,
          accuracy: position.coords.accuracy,
          longitude: position.coords.longitude,
        };
      } catch (error) {
        console.error('Error getting location:', error);
      }
    } else {
      message.info('Geolocation is not available');
    }

    if (!locationData) {
      message.error(
        'Lokasi tidak tersedia. Aktifkan GPS dan izinkan akses lokasi, lalu coba lagi.'
      );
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
    if (!locationCode) {
      message.error('Ambil lokasi sebelum menyimpan.');
      return;
    }
    const body = {
      photos: _.map(values.photos, (photo) => photo.name),
      location_log: {
        geo_latitude: latitude,
        geo_longitude: longitude,
        location: values.location,
        accuracy_meters: locationCode.accuracy,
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
          {locationCode && GOOGLE_MAPS_API_KEY && (
            <div className="mb-3" style={{ width: '100%', height: '300px' }}>
              <GoogleMap
                bootstrapURLKeys={{
                  key: GOOGLE_MAPS_API_KEY,
                }}
                zoom={15}
                hoverDistance={20}
                center={[Number(latitude), Number(longitude)]}
              >
                <Marker
                  text={'Lokasi Anda'}
                  lat={Number(latitude)}
                  lng={Number(longitude)}
                />
              </GoogleMap>
            </div>
          )}
          <Row gutter={16}>
            <Col span={24}>
              <Button onClick={getLocation}>Ambil ulang lokasi</Button>
              {locationCode?.accuracy != null && (
                <span className="ml-2">
                  Akurasi sekitar {Math.round(locationCode.accuracy)} meter
                </span>
              )}
            </Col>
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
