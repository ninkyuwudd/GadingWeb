import React, { useEffect } from 'react';

import dayjs from 'dayjs';
import { message } from 'antd';
import { DatePicker } from 'antd';
import { Modal, Button } from 'antd';
import { Col, Row, Form, Alert, Image } from 'antd';
import { useGetUserDetail } from 'services/api/user';
import { useUpdateBooking } from 'services/api/booking';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { useGetMachineDetail } from 'services/api/machine';

const ModalScheduleForm = ({ onSuccess, serviceId, scheduleDatetime }) => {
  const { open, onOpen, onClose } = useDisclosure();
  const [form] = Form.useForm();

  const { mutate, isPending } = useUpdateBooking({
    onSuccess: () => {
      message.success('Ubah jadwal berhasil!');
      onSuccess();
      onClose();
    },
  });

  const onFinish = (values) => {
    const schedule_datetime = dayjs(values.schedule_datetime).format(
      'YYYY-MM-DD HH:mm:ss'
    );
    mutate({ service_id: serviceId, body: { schedule_datetime } });
  };

  useEffect(() => {
    if (open) {
      const date = scheduleDatetime ? dayjs(scheduleDatetime) : null;
      form.setFieldsValue({ schedule_datetime: date });
    } else {
      form.resetFields();
    }
  }, [form, open, scheduleDatetime]);

  return (
    <div>
      <a size="small" type="primary" onClick={onOpen}>
        Ganti Jadwal
      </a>
      <Modal
        footer={[
          <Button key="back" onClick={onClose}>
            {'Kembali'}
          </Button>,
          <Button
            key="save"
            type="primary"
            htmlType="submit"
            form="formSchedule"
            loading={isPending}
          >
            {'Simpan'}
          </Button>,
        ]}
        open={open}
        onCancel={onClose}
        title={<h4 className="text-primary">{'Ubah Jadwal'}</h4>}
      >
        <Form
          form={form}
          id="formSchedule"
          layout="vertical"
          onFinish={onFinish}
        >
          <Form.Item
            label={'Tgl. Service'}
            name="schedule_datetime"
            rules={FORM_RULES.REQUIRED}
          >
            <DatePicker
              className="w-100"
              format="DD-MM-YYYY HH:mm"
              showTime={{ defaultValue: dayjs('00:00:00', 'HH:mm') }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

const BookingInformation = ({ bookingDetail, reftechBooking }) => {
  const { data: userResponse } = useGetUserDetail({
    user_id: bookingDetail.user_customer_id,
  });
  const userDetail = userResponse?.data_body?.user ?? {};

  const { data: machineResponse } = useGetMachineDetail({
    machine_id: bookingDetail.machine_id,
  });
  const machineDetail = machineResponse?.data_body?.machine ?? {};

  return (
    <Form layout="vertical">
      <Row gutter={16} align="bottom">
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Booking Number'}>
            {bookingDetail.booking_code || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Customer Name'}>
            {userDetail.name || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Company Name'}>
            {userDetail.customer?.company_name || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Email'}>{userDetail.email || '-'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Phone Number'}>
            {userDetail.mobile_number || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Branch'}>
            {userDetail.branches?.length ? (
              <div>
                {userDetail.branches.map((branch, index) => (
                  <div key={index}>{branch.name}</div>
                ))}
              </div>
            ) : (
              '-'
            )}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Province'}>
            {userDetail.profile?.address_province || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'City'}>
            {userDetail.profile?.address_city || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'District'}>
            {userDetail.profile?.address_district || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Sub District'}>
            {userDetail.profile?.address_village || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Zip Code'}>
            {userDetail.profile?.address_postal_code || '-'}
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label={'Street Name'}>
            {userDetail.profile?.address_detail || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Machine Name'}>
            {machineDetail.name || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Serial Number'}>
            {machineDetail.serial_number || '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Type'}>{machineDetail.type || '-'}</Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Buy Date'}>
            {machineDetail.purchased_date
              ? dayjs(machineDetail.purchased_date).format('DD-MM-YYYY')
              : '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Booking Date'}>
            {bookingDetail.booking_datetime
              ? dayjs(bookingDetail.booking_datetime).format('DD-MM-YYYY')
              : '-'}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Jadwal Service'}>
            <p>
              {bookingDetail.detail?.schedule_datetime
                ? dayjs(bookingDetail.detail.schedule_datetime).format(
                    'DD-MM-YYYY'
                  )
                : '-'}
            </p>
            {!!(
              bookingDetail.status_label === 'pending' ||
              bookingDetail.status_label === 'accepted'
            ) && (
              <ModalScheduleForm
                onSuccess={reftechBooking}
                serviceId={bookingDetail.id}
                scheduleDatetime={bookingDetail.detail?.schedule_datetime}
              />
            )}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Upload Foto Customer'}>
            {bookingDetail.status_photos[bookingDetail.status_label]?.length
              ? bookingDetail.status_photos[bookingDetail.status_label].map(
                  (item, index) => (
                    <Image
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                      }}
                      alt=""
                      key={index}
                      className="rounded mr-3"
                      src={item.image_path_full}
                    />
                  )
                )
              : '-'}
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label={'Kendala'}>
            {bookingDetail.detail?.problem ? (
              <Alert type="error" description={bookingDetail.detail?.problem} />
            ) : (
              '-'
            )}
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default BookingInformation;
