import React, { useEffect } from 'react';

import dayjs from 'dayjs';
import { Tag } from 'antd';
import { message } from 'antd';
import { DatePicker } from 'antd';
import { Modal, Button } from 'antd';
import { Col, Row, Form, Alert, Image } from 'antd';
import { useGetUserDetail } from 'services/api/user';
import { useUpdateBooking } from 'services/api/booking';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { useGetMachineDetail } from 'services/api/machine';

const ModalScheduleForm = ({
  hidden,
  onSuccess,
  serviceId,
  scheduleDatetime,
}) => {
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
    <div hidden={hidden}>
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

  const serviceTypeKeys = {
    SERVICES: 'Servis',
    NEW_INSTALL: 'Install Baru',
  };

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

  const status = statusOptions.find(
    (x) => x.value === bookingDetail?.status_label
  );

  return (
    <Form layout="vertical">
      <Row gutter={16} align="bottom">
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Booking Number'}>
            <b>{bookingDetail.booking_code || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Status'}>
            <b>
              <Tag color={status.badgeColor}>{status.label}</Tag>
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Customer Name'}>
            <b>{userDetail.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Company Name'}>
            <b>{userDetail.customer?.company_name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Email'}>
            <b>{userDetail.email || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Phone Number'}>
            <b>{userDetail.mobile_number || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Cabang terdaftar pelanggan'}>
            <b>
              {userDetail.branches?.length ? (
                <div>
                  {userDetail.branches.map((branch, index) => (
                    <div key={index}>{branch.name}</div>
                  ))}
                </div>
              ) : (
                '-'
              )}
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Province'}>
            <b>{userDetail.profile?.address_province || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'City'}>
            <b>{userDetail.profile?.address_city || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'District'}>
            <b>{userDetail.profile?.address_district || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Sub District'}>
            <b>{userDetail.profile?.address_village || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Zip Code'}>
            <b>{userDetail.profile?.address_postal_code || '-'}</b>
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label={'Street Name'}>
            <b>{userDetail.profile?.address_detail || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Machine Name'}>
            <b>{machineDetail?.master_machine?.name || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Machine Code'}>
            <b>{machineDetail?.master_machine?.code || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Serial Number'}>
            <b>{machineDetail.serial_number || '-'}</b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Buy Date'}>
            <b>
              {machineDetail.purchased_date
                ? dayjs(machineDetail.purchased_date).format('DD-MM-YYYY')
                : '-'}
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Booking Date'}>
            <b>
              {bookingDetail.booking_datetime
                ? dayjs(bookingDetail.booking_datetime).format(
                    'DD-MM-YYYY HH:mm:ss'
                  )
                : '-'}
            </b>
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Jadwal Service'}>
            <b>
              {bookingDetail.detail?.schedule_datetime
                ? dayjs(bookingDetail.detail.schedule_datetime).format(
                    'DD-MM-YYYY HH:mm:ss'
                  )
                : '-'}
            </b>
            {bookingDetail.status_label === 'accepted' && (
              <ModalScheduleForm
                onSuccess={reftechBooking}
                serviceId={bookingDetail.id}
                scheduleDatetime={bookingDetail.detail?.schedule_datetime}
              />
            )}
          </Form.Item>
        </Col>
        <Col lg={8} xl={6} sm={12} span={24}>
          <Form.Item label={'Layanan'}>
            <b>
              {bookingDetail.service_type
                ? serviceTypeKeys[bookingDetail.service_type]
                : '-'}
            </b>
          </Form.Item>
        </Col>
        <Col lg={24} xl={12} sm={24} span={24}>
          <Form.Item label={'Upload Foto Customer'}>
            {bookingDetail.status_photos?.['pending']?.length
              ? bookingDetail.status_photos['pending'].map((item, index) => (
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
                ))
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
