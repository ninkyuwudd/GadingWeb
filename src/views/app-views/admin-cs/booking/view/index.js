import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import i18n from 'lang';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  useAcceptBooking,
  useRejectBooking,
  useGetBookingDetail,
} from 'services/api/booking';
import {
  Tag,
  Card,
  Form,
  Alert,
  Input,
  Modal,
  Space,
  Button,
  message,
} from 'antd';
import { BookingSection } from 'views/app-views/head-technician/booking/view/components/BookingSection';
import BookingInformation from 'views/app-views/head-technician/booking/view/components/BookingInformation';
import TechnicianInformation from 'views/app-views/head-technician/booking/view/components/TechnicianInformation';
import {
  BankOutlined,
  TeamOutlined,
  ToolOutlined,
  AuditOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';

import StatusSteps from './components/StatusSteps';
import AfterService from './components/AfterService';
import ServiceBranchControl from './components/ServiceBranchControl';
import AdditionalInformation from './components/AdditionalInformation';

import '../../../head-technician/booking/view/booking-detail.css';

const statusLabels = {
  finish: 'Selesai',
  pending: 'Menunggu',
  rejected: 'Ditolak',
  accepted: 'Diterima',
  cancel: 'Dibatalkan',
  on_going: 'Dalam penugasan',
  on_process: 'Proses perbaikan',
  waiting_approval: 'Menunggu persetujuan pelanggan',
};

const BookingView = () => {
  const { t } = i18n;
  const { id } = useParams();
  const [form] = Form.useForm();
  const [isRejected, setIsRejected] = useState(false);
  const {
    isError,
    isFetching,
    data: bookingResponse,
    refetch: reftechBooking,
  } = useGetBookingDetail({ service_id: id });
  const bookingDetail = bookingResponse?.data_body?.service ?? {};
  const hasTechnicianDetails = [
    'finish',
    'on_going',
    'on_process',
    'waiting_approval',
  ].includes(bookingDetail.status_label);

  const { mutateAsync: acceptBooking } = useAcceptBooking({
    onSuccess: () => {
      message.success('Accept booking berhasil!');
      reftechBooking();
    },
  });
  const { mutateAsync: rejectBooking } = useRejectBooking({
    onSuccess: () => {
      message.success('Batalkan booking berhasil!');
      reftechBooking();
      setIsRejected(false);
    },
  });
  const onCancelConfirmation = async () => {
    try {
      const values = await form.validateFields();
      Modal.confirm({
        title: 'Info',
        okText: 'Lanjutkan',
        cancelText: 'Batalkan',
        content: 'Apakah anda yakin untuk membatalkan Service ini?',
        onOk: () =>
          rejectBooking({
            service_id: id,
            body: { reason: values.reason },
          }).catch(console.log),
      });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (isRejected) form.resetFields();
  }, [form, isRejected]);

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.adminCs'),
        t('pages.adminCs.booking'),
        t('pages.adminCs.booking.view'),
      ]}
      goBack={`${APP_PREFIX_PATH}/admin-cs`}
    >
      {isError ? (
        <Alert
          type="error"
          message="Detail booking tidak dapat dimuat."
          showIcon
        />
      ) : (
        <div className="head-booking-detail">
          <Card
            bordered={false}
            className="booking-hero"
            loading={isFetching && !bookingDetail.id}
          >
            <div className="booking-hero__inner">
              <div>
                <span className="booking-hero__eyebrow">
                  Service center / detail pekerjaan
                </span>
                <div className="booking-hero__title">
                  <h1>{bookingDetail.booking_code || 'Detail booking'}</h1>
                  {bookingDetail.status_label && (
                    <Tag className="booking-hero__status">
                      {statusLabels[bookingDetail.status_label] ||
                        bookingDetail.status_label}
                    </Tag>
                  )}
                </div>
                <p className="booking-hero__subtitle">
                  {bookingDetail.customer?.name || 'Pelanggan'} ·{' '}
                  {bookingDetail.branch?.name || 'Cabang belum ditentukan'}
                </p>
              </div>
              {!isRejected && bookingDetail.status_label === 'pending' && (
                <div className="booking-hero__actions">
                  <Button onClick={() => setIsRejected(true)} danger>
                    Batalkan
                  </Button>
                  <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${id}/edit`}>
                    <Button>Edit booking</Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
          {bookingDetail.id && (
            <>
              <div className="booking-progress">
                <BookingSection
                  tone="teal"
                  title="Progres pekerjaan"
                  icon={<CheckCircleOutlined />}
                  subtitle="Tahapan service dari penerimaan hingga selesai"
                >
                  {['cancel', 'rejected'].includes(
                    bookingDetail.status_label
                  ) ? (
                    <Alert
                      type="warning"
                      message={`Booking ${statusLabels[bookingDetail.status_label].toLowerCase()}.`}
                      showIcon
                    />
                  ) : (
                    <StatusSteps status={bookingDetail.status_label} />
                  )}
                </BookingSection>
              </div>
              <BookingInformation
                bookingDetail={bookingDetail}
                reftechBooking={reftechBooking}
              />
              <BookingSection
                icon={<BankOutlined />}
                title="Cabang penanggung jawab"
                subtitle="Penerimaan booking dan riwayat perpindahan cabang"
              >
                <ServiceBranchControl
                  onAccept={(branch_id, note) =>
                    acceptBooking({ note, branch_id, service_id: id })
                  }
                  booking={bookingDetail}
                  onRefresh={reftechBooking}
                />
              </BookingSection>
              {isRejected && (
                <BookingSection
                  tone="amber"
                  icon={<AuditOutlined />}
                  title="Pembatalan booking"
                  subtitle="Isi alasan sebelum melanjutkan"
                >
                  <Form form={form} layout="vertical">
                    <Form.Item
                      name="reason"
                      label="Alasan Pembatalan"
                      rules={FORM_RULES.REQUIRED}
                      required
                    >
                      <Input.TextArea placeholder="Masukan Alasan" />
                    </Form.Item>
                  </Form>
                  <div className="text-right">
                    <Space>
                      <Button onClick={() => setIsRejected(false)} ghost danger>
                        Kembali
                      </Button>
                      <Button
                        type="primary"
                        onClick={onCancelConfirmation}
                        danger
                      >
                        Lanjut Batalkan
                      </Button>
                    </Space>
                  </div>
                </BookingSection>
              )}
              {bookingDetail.status_label === 'rejected' && (
                <Alert
                  type="warning"
                  message="Alasan penolakan"
                  description={bookingDetail.reject?.reason || '-'}
                  showIcon
                />
              )}
              {hasTechnicianDetails && (
                <>
                  <BookingSection
                    tone="teal"
                    icon={<TeamOutlined />}
                    title="Informasi teknisi"
                    subtitle="Petugas, kedatangan, dan lokasi service"
                  >
                    <TechnicianInformation bookingDetail={bookingDetail} />
                  </BookingSection>
                  <div className="booking-after-service">
                    <BookingSection
                      tone="violet"
                      title="Hasil service"
                      icon={<ToolOutlined />}
                      subtitle="Tindakan, biaya, dan dokumentasi perbaikan"
                    >
                      <AfterService
                        data={bookingDetail}
                        reftechBooking={reftechBooking}
                      />
                    </BookingSection>
                  </div>
                </>
              )}
              <div className="booking-extra">
                <BookingSection
                  icon={<AuditOutlined />}
                  title="Informasi penanganan"
                  subtitle="Petugas yang terlibat dan waktu penyelesaian"
                >
                  <AdditionalInformation bookingDetail={bookingDetail} />
                </BookingSection>
              </div>
            </>
          )}
        </div>
      )}
    </LayoutContainer>
  );
};

export default BookingView;
