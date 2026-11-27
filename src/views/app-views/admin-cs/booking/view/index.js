import React from 'react';
import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';

import i18n from 'lang';
import { message } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { Card, Modal, Space, Button, Divider } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  useAcceptBooking,
  useRejectBooking,
  useGetBookingDetail,
} from 'services/api/booking';

import StatusSteps from './components/StatusSteps';
import AfterService from './components/AfterService';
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
    },
  });

  const onAcceptConfirmation = () => {
    Modal.confirm({
      title: 'Info',
      okText: 'Lanjutkan',
      cancelText: 'Batalkan',
      onOk: () => acceptBooking({ service_id: id }).catch(console.log),
      content: (
        <div>
          Apakah Anda yakin untuk memproses service ini?
          <br />
          Service akan diteruskan ke kepala teknisi dan data customer tidak
          dapat diubah.
        </div>
      ),
    });
  };

  const onCancelConfirmation = () => {
    Modal.confirm({
      title: 'Info',
      okText: 'Lanjutkan',
      cancelText: 'Batalkan',
      content: 'Apakah anda yakin untuk membatalkan Service ini?',
      onOk: () => rejectBooking({ service_id: id }).catch(console.log),
    });
  };

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.adminCs'),
        t('pages.adminCs.booking'),
        t('pages.adminCs.booking.view'),
      ]}
      goBack={`${APP_PREFIX_PATH}/admin-cs`}
    >
      <Card loading={isFetching}>
        <StatusSteps status={bookingDetail.status_label} />
        <br />
        <BookingInformation
          bookingDetail={bookingDetail}
          reftechBooking={reftechBooking}
        />
        {bookingDetail.status_label === 'pending' && (
          <div className="text-right">
            <Space>
              <Button
                type="primary"
                onClick={onCancelConfirmation}
                ghost
                danger
              >
                Batalkan
              </Button>
              <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${id}/edit`}>
                <Button type="primary" ghost>
                  Edit
                </Button>
              </Link>
              <Button type="primary" onClick={onAcceptConfirmation}>
                Accept
              </Button>
            </Space>
          </div>
        )}
        {!!(
          bookingDetail.status_label === 'on_going' ||
          bookingDetail.status_label === 'on_process'
        ) && (
          <div>
            <Divider dashed />
            <TechnicianInformation />
            <Divider dashed />
            <AfterService />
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
