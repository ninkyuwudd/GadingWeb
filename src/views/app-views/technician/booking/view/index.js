import React from 'react';
import { useParams } from 'react-router-dom';

import i18n from 'lang';
import { Tag, Card, Alert } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBookingDetail } from 'services/api/booking';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { BookingSection } from 'views/app-views/head-technician/booking/view/components/BookingSection';
import {
  TeamOutlined,
  ToolOutlined,
  AuditOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import BookingInformation from 'views/app-views/head-technician/booking/view/components/BookingInformation';
import TechnicianInformation from 'views/app-views/head-technician/booking/view/components/TechnicianInformation';

import StatusSteps from './components/StatusSteps';
import AfterService from './components/AfterService';
import ModalOnLocation from './components/ModalOnLocation';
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

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.technician'),
        t('pages.technician.booking'),
        t('pages.technician.booking.view'),
      ]}
      goBack={`${APP_PREFIX_PATH}/technician`}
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
              {bookingDetail.status_label === 'on_going' && (
                <div className="booking-hero__actions">
                  <ModalOnLocation serviceId={id} onSuccess={reftechBooking} />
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
                allowScheduleChange={false}
                bookingDetail={bookingDetail}
                reftechBooking={reftechBooking}
              />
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
