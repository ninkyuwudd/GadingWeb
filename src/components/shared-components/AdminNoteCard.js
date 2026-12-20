import React from 'react';

import dayjs from 'dayjs';
import { Alert } from 'antd';

/** The note written when the booking was accepted (read-only). */
const AdminNoteCard = ({ booking }) => {
  if (!booking?.admin_note) return null;
  const by = [
    booking.admin_note_by_name,
    booking.admin_note_at &&
      dayjs(booking.admin_note_at).format('DD MMM YYYY, HH:mm'),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Alert
      description={
        <div>
          <div style={{ whiteSpace: 'pre-line' }}>{booking.admin_note}</div>
          {by && <div style={{ marginTop: 6, fontSize: 12 }}>Oleh {by}</div>}
        </div>
      }
      type="warning"
      message="Catatan admin"
      style={{ marginBottom: 18 }}
      showIcon
    />
  );
};

export default AdminNoteCard;
