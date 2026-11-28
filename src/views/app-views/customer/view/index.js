import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

import i18n from 'lang';
import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { Col, Row, Card, Button, Divider, message } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { useCustomerOverview, exportCustomerProfile } from 'services/api/user';

import TableMachine from './components/TableMachine';
import TableRepairHistory from './components/TableRepairHistory';

const CustomerView = () => {
  const { t } = i18n;
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [exporting, setExporting] = useState(false);

  const {
    error,
    isError,
    isFetching,
    data: customerDetail,
  } = useCustomerOverview(id, page);
  const errorStatus = error?.response?.status;
  const errorText =
    errorStatus === 403
      ? 'Anda tidak memiliki akses ke pelanggan ini.'
      : errorStatus === 404
        ? 'Data pelanggan atau layanan profil tidak ditemukan. Pastikan backend sudah diperbarui.'
        : 'Data pelanggan gagal dimuat. Periksa koneksi dan layanan backend, lalu coba lagi.';

  const customersDetail = customerDetail?.data_body?.user ?? {};
  const summary = customerDetail?.data_body?.summary;
  const machines = customerDetail?.data_body?.machines_paginated;
  const downloadProfile = async () => {
    setExporting(true);
    try {
      const blob = await exportCustomerProfile(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'profil-pelanggan.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Gagal mengunduh profil pelanggan.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <LayoutContainer
      goBack={`${APP_PREFIX_PATH}/customer`}
      breadcrumbs={[t('pages.customer'), t('pages.customer.view')]}
    >
      <Card loading={isFetching}>
        {isError ? (
          <p>{errorText}</p>
        ) : (
          <>
            <h4>Data Customer</h4>
            <Button
              className="mb-3"
              loading={exporting}
              onClick={downloadProfile}
            >
              Export Profil Excel
            </Button>
            <Row gutter={8}>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Customer ID</div>
                <p>{customersDetail.id || '-'}</p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Terdaftar sejak</div>
                <p>
                  {customersDetail.created_at
                    ? dayjs(customersDetail.created_at).format('DD-MM-YYYY')
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Customer Name</div>
                <p>{customersDetail?.name ? customersDetail?.name : '-'}</p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Company Name</div>
                <p>
                  {customersDetail?.customer?.company_name
                    ? customersDetail?.customer?.company_name
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Email</div>
                <p>{customersDetail?.email ? customersDetail?.email : '-'}</p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Phone Number</div>
                <p>
                  {customersDetail?.mobile_number
                    ? customersDetail?.mobile_number
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Branch</div>
                <div>
                  {customersDetail?.branches?.length !== 0
                    ? customersDetail?.branches?.map((item) => {
                        return <div key={item.id}>{item.name}</div>;
                      })
                    : '-'}
                </div>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Province</div>
                <p>
                  {customersDetail?.profile?.address_province
                    ? customersDetail?.profile?.address_province
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>City</div>
                <p>
                  {customersDetail?.profile?.address_city
                    ? customersDetail?.profile?.address_city
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>District</div>
                <p>
                  {customersDetail?.profile?.address_district
                    ? customersDetail?.profile?.address_district
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Sub-District</div>
                <p>
                  {customersDetail?.profile?.address_village
                    ? customersDetail?.profile?.address_village
                    : '-'}
                </p>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <div>Zip Code</div>
                <p>
                  {customersDetail?.profile?.address_postal_code
                    ? customersDetail?.profile?.address_postal_code
                    : '-'}
                </p>
              </Col>
              <Col lg={16} xl={12} sm={12} span={24}>
                <div>Address</div>
                <div className="d-flex">
                  <p>
                    {customersDetail?.profile?.address_detail
                      ? customersDetail?.profile?.address_detail
                      : '-'}
                  </p>
                </div>
              </Col>
            </Row>
            <Divider dashed />
            <h4>Ringkasan pelanggan</h4>
            <p>
              Jumlah mesin: <b>{summary?.machine_count ?? 0}</b> &nbsp; | &nbsp;
              Total work order: <b>{summary?.service_count ?? 0}</b> &nbsp; |
              &nbsp; Order terakhir dibuat:{' '}
              <b>
                {summary?.last_service_at
                  ? dayjs(summary.last_service_at).format('DD-MM-YYYY HH:mm')
                  : '-'}
              </b>
            </p>
            <p>
              Ringkasan dan riwayat mengikuti hak akses cabang. Mesin yang tidak
              memiliki work order yang dapat diakses hanya ditampilkan kepada
              HO.
            </p>
            <Divider dashed />
            <h4>Mesin pelanggan</h4>
            <TableMachine
              page={page}
              machines={machines}
              onPageChange={setPage}
              onSelect={setSelectedMachine}
            />
            <Divider dashed />
            <h4>
              Riwayat Service{' '}
              {selectedMachine
                ? `— ${selectedMachine.name || selectedMachine.master_machine?.name || 'Mesin'} (${selectedMachine.serial_number || 'tanpa serial'})`
                : 'Pelanggan'}
            </h4>
            {selectedMachine && (
              <Button className="mb-3" onClick={() => setSelectedMachine(null)}>
                Tampilkan semua mesin
              </Button>
            )}
            <TableRepairHistory
              userId={id}
              machineId={selectedMachine?.id}
              key={selectedMachine?.id || 'all'}
            />
          </>
        )}
      </Card>
    </LayoutContainer>
  );
};
export default CustomerView;
