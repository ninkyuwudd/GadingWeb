import React from 'react';
import { useParams } from 'react-router-dom';

import i18n from 'lang';
import { Card, Space, Divider } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetBookingDetail } from 'services/api/booking';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import StatusSteps from './components/StatusSteps';
import AfterService from './components/AfterService';
import ModalOnLocation from './components/ModalOnLocation';
import BookingInformation from './components/BookingInformation';
import TechnicianInformation from './components/TechnicianInformation';
import AdditionalInformation from './components/AdditionalInformation';

const BookingView = () => {
  const { t } = i18n;
  const { id } = useParams();

  const {
    isFetching,
    data: bookingResponse,
    refetch: reftechBooking,
  } = useGetBookingDetail({
    service_id: id,
  });
  const bookingDetail = bookingResponse?.data_body?.service ?? {};

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.technician'),
        t('pages.technician.booking'),
        t('pages.technician.booking.view'),
      ]}
      goBack={`${APP_PREFIX_PATH}/technician`}
    >
      <Card loading={isFetching}>
        <StatusSteps status={bookingDetail.status_label} />
        <br />
        <BookingInformation
          bookingDetail={bookingDetail}
          reftechBooking={reftechBooking}
        />
        <div className="text-right">
          <Space>
            {!!(bookingDetail.status_label === 'on_going') && (
              <ModalOnLocation serviceId={id} onSuccess={reftechBooking} />
            )}
          </Space>
        </div>
        {!!(
          bookingDetail.status_label === 'on_going' ||
          bookingDetail.status_label === 'on_process' ||
          bookingDetail.status_label === 'waiting_approval' ||
          bookingDetail.status_label === 'finish'
        ) && (
          <div>
            <Divider dashed />
            <TechnicianInformation bookingDetail={bookingDetail} />
            <Divider dashed />
            <AfterService
              data={bookingDetail}
              reftechBooking={reftechBooking}
            />
          </div>
        )}
        <div>
          <Divider dashed />
          <AdditionalInformation bookingDetail={bookingDetail} />
        </div>
      </Card>
    </LayoutContainer>
  );
};

export default BookingView;
