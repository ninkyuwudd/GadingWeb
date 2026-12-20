import React, { useEffect } from 'react';

import dayjs from 'dayjs';
import { useGetUserDetail } from 'services/api/user';
import { useUpdateBooking } from 'services/api/booking';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { useGetMachineDetail } from 'services/api/machine';
import AdminNoteCard from 'components/shared-components/AdminNoteCard';
import {
  Col,
  Row,
  Form,
  Image,
  Modal,
  Button,
  message,
  DatePicker,
} from 'antd';
import {
  ToolOutlined,
  UserOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons';

import { InfoField, BookingSection } from './BookingSection';

const formatDate = (value, format = 'DD MMM YYYY, HH:mm') =>
  value ? dayjs(value).format(format) : '-';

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

  useEffect(() => {
    if (open)
      form.setFieldsValue({
        schedule_datetime: scheduleDatetime ? dayjs(scheduleDatetime) : null,
      });
    else form.resetFields();
  }, [form, open, scheduleDatetime]);

  const onFinish = (values) =>
    mutate({
      service_id: serviceId,
      body: {
        schedule_datetime: dayjs(values.schedule_datetime).format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      },
    });

  return (
    <>
      <Button type="link" size="small" onClick={onOpen}>
        Ganti jadwal
      </Button>
      <Modal
        open={open}
        okText="Simpan"
        onCancel={onClose}
        title="Ubah Jadwal"
        cancelText="Kembali"
        onOk={() => form.submit()}
        confirmLoading={isPending}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Tgl. Service"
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
    </>
  );
};

const BookingInformation = ({
  bookingDetail,
  reftechBooking,
  allowScheduleChange = true,
}) => {
  const { data: userResponse } = useGetUserDetail({
    user_id: bookingDetail.user_customer_id,
  });
  const { data: machineResponse } = useGetMachineDetail({
    machine_id: bookingDetail.machine_id,
  });
  const customer =
    userResponse?.data_body?.user || bookingDetail.customer || {};
  const machine =
    machineResponse?.data_body?.machine || bookingDetail.machine || {};
  const photos = bookingDetail.status_photos?.pending || [];
  const address = customer.profile || {};
  const serviceType = { SERVICES: 'Servis', NEW_INSTALL: 'Install baru' };

  return (
    <>
      <AdminNoteCard booking={bookingDetail} />
      <Row gutter={[18, 18]}>
        <Col xs={24} lg={12}>
          <BookingSection
            title="Informasi booking"
            icon={<CalendarOutlined />}
            subtitle="Jadwal dan cabang penanggung jawab"
          >
            <div className="booking-info-grid">
              <InfoField
                label="Nomor booking"
                value={bookingDetail.booking_code}
              />
              <InfoField
                label="Jenis layanan"
                value={serviceType[bookingDetail.service_type]}
              />
              <InfoField
                label="Tanggal booking"
                value={formatDate(bookingDetail.booking_datetime)}
              />
              <InfoField label="Jadwal service">
                <span>
                  {formatDate(bookingDetail.detail?.schedule_datetime)}
                </span>
                {allowScheduleChange &&
                  bookingDetail.status_label === 'accepted' && (
                    <div>
                      <ModalScheduleForm
                        scheduleDatetime={
                          bookingDetail.detail?.schedule_datetime
                        }
                        onSuccess={reftechBooking}
                        serviceId={bookingDetail.id}
                      />
                    </div>
                  )}
              </InfoField>
              <InfoField
                label="Cabang penanggung jawab"
                value={bookingDetail.branch?.name || 'Belum ditentukan'}
                wide
              />
            </div>
          </BookingSection>
        </Col>
        <Col xs={24} lg={12}>
          <BookingSection
            tone="teal"
            title="Pelanggan"
            icon={<UserOutlined />}
            subtitle="Identitas dan kontak pelanggan"
          >
            <div className="booking-info-grid">
              <InfoField value={customer.name} label="Nama pelanggan" />
              <InfoField
                label="Perusahaan"
                value={customer.customer?.company_name || customer.company_name}
              />
              <InfoField label="Nomor telepon" value={customer.mobile_number} />
              <InfoField label="Email" value={customer.email} />
              <InfoField
                value={customer.branches
                  ?.map((branch) => branch.name)
                  .join(', ')}
                label="Cabang terdaftar pelanggan"
                wide
              />
            </div>
          </BookingSection>
        </Col>
        <Col xs={24} lg={12}>
          <BookingSection
            tone="violet"
            title="Alamat pelanggan"
            icon={<EnvironmentOutlined />}
            subtitle="Lokasi yang tercatat pada profil"
          >
            <div className="booking-info-grid">
              <InfoField
                label="Alamat lengkap"
                value={address.address_detail}
                wide
              />
              <InfoField
                label="Kota / kabupaten"
                value={address.address_city}
              />
              <InfoField label="Provinsi" value={address.address_province} />
              <InfoField label="Kecamatan" value={address.address_district} />
              <InfoField label="Kelurahan" value={address.address_village} />
              <InfoField label="Kode pos" value={address.address_postal_code} />
            </div>
          </BookingSection>
        </Col>
        <Col xs={24} lg={12}>
          <BookingSection
            tone="amber"
            icon={<ToolOutlined />}
            title="Informasi mesin"
            subtitle="Unit yang akan ditangani"
          >
            <div className="booking-info-grid">
              <InfoField
                label="Nama mesin"
                value={machine.master_machine?.name || machine.name}
              />
              <InfoField
                label="Kode mesin"
                value={machine.master_machine?.code}
              />
              <InfoField label="Nomor seri" value={machine.serial_number} />
              <InfoField
                label="Tanggal pembelian"
                value={formatDate(machine.purchased_date, 'DD MMM YYYY')}
              />
            </div>
          </BookingSection>
        </Col>
        <Col span={24}>
          <BookingSection
            tone="amber"
            title="Keluhan pelanggan"
            icon={<CustomerServiceOutlined />}
            subtitle="Kendala dan foto yang dikirim saat booking"
          >
            <div className="booking-info-grid">
              <InfoField label="Kendala" wide>
                <div className="booking-note">
                  {bookingDetail.detail?.problem ||
                    'Belum ada kendala yang dicatat.'}
                </div>
              </InfoField>
              <InfoField label="Foto pelanggan" wide>
                {photos.length ? (
                  <div className="booking-photos">
                    {photos.map((photo, index) => (
                      <Image
                        key={photo.id || index}
                        src={photo.image_path_full}
                        alt={`Foto pelanggan ${index + 1}`}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="booking-empty">
                    Belum ada foto pelanggan.
                  </span>
                )}
              </InfoField>
            </div>
          </BookingSection>
        </Col>
      </Row>
    </>
  );
};

export default BookingInformation;
