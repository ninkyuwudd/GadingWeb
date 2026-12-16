import React, { useState } from 'react';

import dayjs from 'dayjs';
import { Alert, QRCode, Button, message } from 'antd';
import { useQueryClient } from '@tanstack/react-query';
import { ReloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { regenerateActivation, useCustomerActivation } from 'services/api/user';

import PrintArea from './PrintArea';

// Shown on a customer who was pre-registered by an admin and has not
// activated the account yet: the activation code + QR to print.
const ActivationCard = ({ customerId, customerName }) => {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);
  const { data, isLoading } = useCustomerActivation(customerId);
  const body = data?.data_body;
  const activation = body?.activation;

  const renew = async () => {
    setBusy(true);
    try {
      await regenerateActivation(customerId);
      await queryClient.invalidateQueries({
        queryKey: ['customer-activation', customerId],
      });
      message.success('Kode aktivasi baru dibuat. Kode lama tidak berlaku.');
    } catch (error) {
      message.error('Kode aktivasi baru gagal dibuat.');
    } finally {
      setBusy(false);
    }
  };

  if (isLoading || !body || body.is_activated) return null;

  const expires = activation
    ? dayjs(activation.expires_at).format('DD MMM YYYY')
    : null;

  return (
    <>
      <Alert
        description={
          <div className="gm-activation">
            {activation && (
              <QRCode
                size={120}
                type="svg"
                bordered={false}
                value={activation.qr_value}
              />
            )}
            <div>
              <p>
                Email dan nomor WhatsApp diisi customer saat aktivasi di
                lokasi. Cetak QR Aktivasi ini untuk dibawa teknisi.
              </p>
              {activation ? (
                <p>
                  Kode aktivasi:{' '}
                  <strong className="gm-activation__code">
                    {activation.code}
                  </strong>
                  {` · berlaku s/d ${expires}`}
                </p>
              ) : (
                <p>Kode aktivasi sudah tidak berlaku. Buat kode baru.</p>
              )}
              <div className="gm-activation__actions">
                {activation && (
                  <Button
                    type="primary"
                    icon={<PrinterOutlined />}
                    onClick={() => setPrinting(true)}
                  >
                    Cetak QR Aktivasi
                  </Button>
                )}
                <Button
                  loading={busy}
                  onClick={renew}
                  icon={<ReloadOutlined />}
                >
                  Buat Kode Baru
                </Button>
              </div>
            </div>
          </div>
        }
        type="warning"
        className="mb-4"
        message="Akun belum diaktivasi"
        showIcon
      />
      {printing && activation && (
        <PrintArea onDone={() => setPrinting(false)}>
          <div className="gm-activation-sheet">
            <div className="gm-activation-sheet__brand">
              GADING MURNI SERVICE
            </div>
            <h1>QR Aktivasi Akun</h1>
            <p className="gm-activation-sheet__name">{customerName}</p>
            <QRCode
              size={220}
              type="svg"
              bordered={false}
              value={activation.qr_value}
            />
            <div className="gm-activation-sheet__code">{activation.code}</div>
            <ol>
              <li>Pasang aplikasi Gading Murni di HP customer.</li>
              <li>Di halaman login, pilih Aktivasi Akun lalu scan QR ini.</li>
              <li>
                Isi nomor WhatsApp, email, dan password, lalu masukkan kode OTP
                yang dikirim ke WhatsApp.
              </li>
            </ol>
            <small>Berlaku s/d {expires}. Hanya bisa dipakai sekali.</small>
          </div>
        </PrintArea>
      )}
    </>
  );
};

export default ActivationCard;
