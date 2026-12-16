import { useLocation } from 'react-router-dom';
import React, { useState, useEffect } from 'react';

import { Spin, Alert, Button } from 'antd';
import { API_BASE_URL } from 'configs/AppConfig';
import { PrinterOutlined } from '@ant-design/icons';
import { MachineLabel } from 'views/app-views/customer/view/components/MachineLabels';

import 'views/app-views/customer/view/components/qr-print.css';

// Public page opened from the customer app for several machine stickers at
// once (selected or all), same layout as the office print.
const LabelsPage = () => {
  const { search } = useLocation();
  const [labels, setLabels] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/public/machine-labels${search}`, {
      headers: { accept: 'application/json' },
    })
      .then((res) => res.json().then((json) => ({ json, ok: res.ok })))
      .then(({ ok, json }) => {
        if (ok) setLabels(json?.data_body?.labels ?? []);
        else setError('Link label tidak berlaku. Buka lagi dari aplikasi.');
      })
      .catch(() => setError('Label gagal dimuat. Periksa koneksi internet.'));
  }, [search]);

  return (
    <div style={{ padding: 24, maxWidth: 820, margin: '0 auto' }}>
      {error && <Alert type="error" message={error} showIcon />}
      {!labels && !error && <Spin />}
      {labels && (
        <>
          <p className="gm-no-print" style={{ marginBottom: 16 }}>
            {labels.length} label QR mesin. Cetak di kertas stiker (70 × 35
            mm), atau simpan sebagai PDF lewat menu cetak.
          </p>
          <div className="gm-label-sheet">
            {labels.map((label) => (
              <MachineLabel label={label} key={label.machine_id} />
            ))}
          </div>
          <Button
            type="primary"
            className="gm-no-print"
            style={{ marginTop: 24 }}
            icon={<PrinterOutlined />}
            onClick={() => window.print()}
          >
            Cetak / Simpan PDF
          </Button>
        </>
      )}
    </div>
  );
};

export default LabelsPage;
