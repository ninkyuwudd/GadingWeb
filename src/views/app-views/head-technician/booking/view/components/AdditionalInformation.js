import React from 'react';

import dayjs from 'dayjs';

import { InfoField } from './BookingSection';

const AdditionalInformation = ({ bookingDetail }) => (
  <div className="booking-info-grid">
    <InfoField label="Admin CS" value={bookingDetail.approved_by_user?.name} />
    <InfoField
      label="Kepala teknisi"
      value={bookingDetail.assigned_by_user?.name}
    />
    <InfoField label="Teknisi" value={bookingDetail.technician?.name} />
    <InfoField
      value={
        bookingDetail.detail?.finish_datetime
          ? dayjs(bookingDetail.detail.finish_datetime).format(
              'DD MMM YYYY, HH:mm'
            )
          : '-'
      }
      label="Selesai perbaikan teknisi"
    />
  </div>
);

export default AdditionalInformation;
