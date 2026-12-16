import React, { useState } from 'react';

import { QRCode, Button, message } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { getMachineLabels } from 'services/api/user';

import PrintArea from './PrintArea';

// One sticker: QR on the left, machine name, kode barang and SN on the right.
export const MachineLabel = ({ label }) => (
  <div className="gm-label">
    <QRCode size={112} type="svg" bordered={false} value={label.qr_code} />
    <div className="gm-label__text">
      <span className="gm-label__brand">GADING MURNI SERVICE</span>
      <strong>{label.name}</strong>
      <span>Kode {label.code}</span>
      <span>SN {label.serial_number}</span>
    </div>
  </div>
);

// Prints the stickers of a customer's machines (or of the given machines).
const PrintMachineLabelsButton = ({
  size,
  children,
  disabled,
  customerId,
  machineIds,
}) => {
  const [labels, setLabels] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMachineLabels({
        customer_id: customerId,
        machine_ids: machineIds,
      });
      const list = res?.data_body?.labels ?? [];
      const printable = list.filter((item) => item.qr_code);
      const missing = list.length - printable.length;
      if (!list.length) {
        message.info('Belum ada mesin untuk dicetak.');
        return;
      }
      if (missing) {
        message.warning(
          `${missing} mesin belum punya QR karena nomor serinya kosong, jadi tidak dicetak.`
        );
      }
      if (printable.length) setLabels(printable);
    } catch (error) {
      message.error('Label gagal dimuat.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        size={size}
        onClick={load}
        loading={loading}
        disabled={disabled}
        icon={<PrinterOutlined />}
      >
        {children}
      </Button>
      {labels && (
        <PrintArea onDone={() => setLabels(null)}>
          <div className="gm-label-sheet">
            {labels.map((label) => (
              <MachineLabel label={label} key={label.machine_id} />
            ))}
          </div>
        </PrintArea>
      )}
    </>
  );
};

export default PrintMachineLabelsButton;
