import React from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import { Card, Alert, Button } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import SlaBilling from 'views/app-views/dashboard/components/SlaBilling';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import AdvancedAnalysis from 'views/app-views/dashboard/components/AdvancedAnalysis';
import OperationsReport from 'views/app-views/dashboard/components/OperationsReport';
import ExecutiveDashboard from 'views/app-views/dashboard/components/ExecutiveDashboard';

const titles = {
  sla: 'Status & SLA',
  issues: 'Jenis Kerusakan',
  branches: 'Kinerja Cabang',
  system: 'Aktivitas Sistem',
  visits: 'Kunjungan Teknisi',
  customers: 'Data Pelanggan',
  activity: 'Aktivitas Service',
  billing: 'Tagihan & Pembayaran',
  machines: 'Riwayat Service Mesin',
  satisfaction: 'Kepuasan Pelanggan',
  repeat: 'Repeat Service & Garansi',
  technicians: 'Produktivitas Teknisi',
};

const Reports = () => {
  const { section } = useParams();
  const userType = useSelector((state) => state.auth.user?.type);
  if (userType !== 'SUPER_ADMIN')
    return (
      <LayoutContainer>
        <Alert
          type="warning"
          message="Laporan ini hanya tersedia untuk superadmin."
          showIcon
        />
      </LayoutContainer>
    );
  if (!titles[section])
    return (
      <LayoutContainer>
        <Alert type="warning" message="Laporan tidak ditemukan." showIcon />
      </LayoutContainer>
    );
  let content;
  if (
    ['visits', 'activity', 'branches', 'machines', 'technicians'].includes(
      section
    )
  )
    content = <ExecutiveDashboard section={section} />;
  else if (['repeat', 'customers', 'satisfaction'].includes(section))
    content = <AdvancedAnalysis section={section} />;
  else if (['sla', 'billing'].includes(section))
    content = <SlaBilling section={section} />;
  else
    content = (
      <OperationsReport section={section === 'system' ? 'activity' : section} />
    );
  return (
    <>
      <LayoutContainer>
        <Card
          extra={
            <Link to={`${APP_PREFIX_PATH}/dashboard`}>
              <Button>Kembali ke Dashboard</Button>
            </Link>
          }
          title={`Laporan ${titles[section]}`}
        />
      </LayoutContainer>
      {['visits', 'activity', 'branches', 'machines', 'technicians'].includes(
        section
      ) ? (
        content
      ) : (
        <LayoutContainer>{content}</LayoutContainer>
      )}
    </>
  );
};

export default Reports;
