import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';

import { Spin, Alert, Button } from 'antd';
import { API_BASE_URL } from 'configs/AppConfig';
import { PrinterOutlined } from '@ant-design/icons';
import { MachineLabel } from 'views/app-views/customer/view/components/MachineLabels';

import 'views/app-views/customer/view/components/qr-print.css';

// Public page opened from the customer app ("Cetak Label QR"): shows one
// machine sticker, same layout as the office print, ready to print or save.
const LabelPage = () => {
  const { id } = useParams();
  const { search } = useLocation();
  const [label, setLabel] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/public/machine-label/${id}${search}`, {
      headers: { accept: 'application/json' },
    })
      .then((res) => res.json().then((json) => ({ json, ok: res.ok })))
      .then(({ ok, json }) => {
        if (ok) setLabel(json?.data_body?.label);
        else setError('Link label tidak berlaku. Buka lagi dari aplikasi.');
      })
      .catch(() => setError('Label gagal dimuat. Periksa koneksi internet.'));
  }, [id, search]);

  return (
    <div style={{ padding: 24, maxWidth: 520, margin: '0 auto' }}>
      {error && <Alert type="error" message={error} showIcon />}
      {!label && !error && <Spin />}
      {label && (
        <>
          <p className="gm-no-print" style={{ marginBottom: 16 }}>
            Label QR mesin. Cetak di kertas stiker (70 × 35 mm), atau simpan
            sebagai PDF lewat menu cetak.
          </p>
          <div className="gm-label-sheet gm-print-target">
            <MachineLabel label={label} />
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

export default LabelPage;
