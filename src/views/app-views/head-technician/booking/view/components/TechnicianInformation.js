import React from 'react';

import dayjs from 'dayjs';
import { Image } from 'antd';

import { InfoField } from './BookingSection';

const TechnicianInformation = ({ bookingDetail = {} }) => {
  const technician = bookingDetail.technician || {};
  const photos = technician.processing_photos || [];
  const coordinates =
    technician.geo_latitude != null && technician.geo_longitude != null
      ? `${technician.geo_latitude}, ${technician.geo_longitude}`
      : '-';
  const review = bookingDetail.reviews?.[0];
  return (
    <div className="booking-info-grid">
      <InfoField label="Nama teknisi" value={technician.name} />
      <InfoField label="Nomor telepon" value={technician.mobile_number} />
      <InfoField
        value={
          technician.arrive_datetime
            ? dayjs(technician.arrive_datetime).format('DD MMM YYYY, HH:mm')
            : '-'
        }
        label="Waktu sampai lokasi"
      />
      <InfoField label="Lokasi" value={technician.location} />
      <InfoField label="Koordinat" value={coordinates} />
      <InfoField label="Foto di lokasi" wide>
        {photos.length ? (
          <div className="booking-photos">
            {photos.map((photo, index) => (
              <Image
                key={photo.id || index}
                src={photo.image_path_full}
                alt={`Foto teknisi di lokasi ${index + 1}`}
              />
            ))}
          </div>
        ) : (
          <span className="booking-empty">Belum ada foto di lokasi.</span>
        )}
      </InfoField>
      <InfoField label="Review pelanggan" wide>
        {review ? (
          <>
            {review.review || '-'}{' '}
            <span className="booking-empty">
              {' '}
              · Rating {review.rating ?? '-'}/5
            </span>
          </>
        ) : (
          <span className="booking-empty">Belum ada review pelanggan.</span>
        )}
      </InfoField>
    </div>
  );
};

export default TechnicianInformation;
