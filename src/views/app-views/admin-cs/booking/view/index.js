import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import React, { useState, useEffect } from 'react';

import i18n from 'lang';
import { Form } from 'antd';
import { Input } from 'antd';
import { message } from 'antd';
import FormItem from 'antd/es/form/FormItem';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { Card, Modal, Space, Button, Divider } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  useAcceptBooking,
  useRejectBooking,
  useGetBookingDetail,
} from 'services/api/booking';

import StatusSteps from './components/StatusSteps';
import AfterService from './components/AfterService';
// import ModalOnLocation from './components/ModalOnLocation';
import BookingInformation from './components/BookingInformation';
// import ModalAssignTechnician from './components/ModalAssignTechnician';
import TechnicianInformation from './components/TechnicianInformation';
import AdditionalInformation from './components/AdditionalInformation';

const BookingView = () => {
  const { t } = i18n;
  const { id } = useParams();
  const [form] = Form.useForm();
  // const reason = Form.useWatch('reason', form);
  const [isRejected, setIsRejected] = useState(false);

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
      setIsRejected(false);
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
    if (isRejected) {
      form.resetFields();
    }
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
      <Card loading={isFetching}>
        <StatusSteps status={bookingDetail.status_label} />
        <br />
        <BookingInformation
          bookingDetail={bookingDetail}
          reftechBooking={reftechBooking}
        />
        {isRejected && (
          <div className="mb-3">
            <Form form={form} layout="vertical">
              <FormItem
                name="reason"
                label="Alasan Pembatalan"
                rules={FORM_RULES.REQUIRED}
                required
              >
                <Input.TextArea placeholder="Masukan Alasan" />
              </FormItem>
            </Form>
            <div className="text-right">
              <Space>
                <Button onClick={() => setIsRejected(false)} ghost danger>
                  Kembali
                </Button>
                <Button type="primary" onClick={onCancelConfirmation} danger>
                  Lanjut Batalkan
                </Button>
              </Space>
            </div>
          </div>
        )}
        {bookingDetail?.status_label === 'rejected' && (
          <div>
            <Form layout="vertical">
              <FormItem name="reason" label="Alasan Pembatalan">
                {bookingDetail?.reject?.reason || '-'}
              </FormItem>
            </Form>
          </div>
        )}
        {!isRejected && (
          <div className="text-right">
            <Space>
              {bookingDetail.status_label === 'pending' && (
                <Button
                  type="primary"
                  onClick={() => setIsRejected(true)}
                  ghost
                  danger
                >
                  Batalkan
                </Button>
              )}
              {bookingDetail.status_label === 'pending' && (
                <Link to={`${APP_PREFIX_PATH}/admin-cs/booking/${id}/edit`}>
                  <Button type="primary" ghost>
                    Edit
                  </Button>
                </Link>
              )}
              {bookingDetail.status_label === 'pending' && (
                <Button type="primary" onClick={onAcceptConfirmation}>
                  Accept
                </Button>
              )}
              {/* {!!(
            bookingDetail.status_label === 'accepted' &&
            bookingDetail.detail?.schedule_datetime
          ) && (
            <ModalAssignTechnician
              serviceId={id}
              onSuccess={reftechBooking}
            />
          )} */}
              {/* {!!(
            bookingDetail.status_label === 'on_going' &&
            bookingDetail.detail?.schedule_datetime
          ) && <ModalOnLocation serviceId={id} onSuccess={reftechBooking} />} */}
            </Space>
          </div>
        )}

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
