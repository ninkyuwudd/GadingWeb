import React, { useState } from 'react';

import { Button, message } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { exportBooking } from 'services/api/booking';

const ServiceExportButton = ({ params }) => {
  const [loading, setLoading] = useState(false);

  const download = async () => {
    setLoading(true);
    try {
      const blob = await exportBooking(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `data-service-${new Date().toLocaleDateString('en-CA')}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Gagal mengunduh data service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button loading={loading} onClick={download} icon={<DownloadOutlined />}>
      Export Excel
    </Button>
  );
};

export default ServiceExportButton;
