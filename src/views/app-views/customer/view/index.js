import { useParams } from 'react-router-dom';
import React, { useRef, useState } from 'react';

import i18n from 'lang';
import dayjs from 'dayjs';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useMenuActions } from 'utils/hooks/useMenuActions';
import { Col, Row, Card, Alert, Space, Button, message } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { useCustomerOverview, exportCustomerProfile } from 'services/api/user';
import {
  EditOutlined,
  ToolOutlined,
  PlusOutlined,
  UserOutlined,
  HistoryOutlined,
  CalendarOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  ApartmentOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';

import TableMachine from './components/TableMachine';
import ActivationCard from './components/ActivationCard';
import EditProfileModal from './components/EditProfileModal';
import MachineFormModal from './components/MachineFormModal';
import TableRepairHistory from './components/TableRepairHistory';
import PrintMachineLabelsButton from './components/MachineLabels';

import './customer-detail.css';

const dateTime = (value, format = 'DD MMM YYYY, HH:mm') =>
  value ? dayjs(value).format(format) : '-';

const Section = ({ icon, title, extra, subtitle, children, tone = 'blue' }) => (
  <Card
    bordered={false}
    className={`customer-section customer-section--${tone}`}
  >
    <div className="customer-section__heading">
      <div className="customer-section__title-group">
        <span aria-hidden="true" className="customer-section__icon">
          {icon}
        </span>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {extra && <div className="customer-section__extra">{extra}</div>}
    </div>
    {children}
  </Card>
);

const Field = ({ wide, label, value }) => (
  <div className={`customer-field${wide ? ' customer-field--wide' : ''}`}>
    <span className="customer-field__label">{label}</span>
    <div className="customer-field__value">{value || '-'}</div>
  </div>
);

const CustomerView = () => {
  const { t } = i18n;
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [machineModal, setMachineModal] = useState({
    open: false,
    machine: null,
  });
  const actions = useMenuActions('customer');
  const canEdit = actions.includes('EDIT');
  const canDelete = actions.includes('DELETE');
  const historyRef = useRef(null);
  const {
    error,
    isError,
    refetch,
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
  const customer = customerDetail?.data_body?.user ?? {};
  const summary = customerDetail?.data_body?.summary;
  const machines = customerDetail?.data_body?.machines_paginated;
  const address = customer.profile || {};
  const branchNames = customer.branches
    ?.map((branch) => branch.name)
    .join(', ');
  const selectedName =
    selectedMachine?.master_machine?.name || selectedMachine?.name || 'Mesin';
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
    } catch (downloadError) {
      message.error('Gagal mengunduh profil pelanggan.');
    } finally {
      setExporting(false);
    }
  };
  const selectMachine = (machine) => {
    setSelectedMachine(machine);
    requestAnimationFrame(() =>
      historyRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    );
  };

  return (
    <LayoutContainer
      goBack={`${APP_PREFIX_PATH}/customer`}
      breadcrumbs={[t('pages.customer'), t('pages.customer.view')]}
    >
      {isError ? (
        <Alert type="error" message={errorText} showIcon />
      ) : isFetching && !customerDetail ? (
        <Card loading />
      ) : (
        <div className="customer-detail">
          <Card bordered={false} className="customer-hero">
            <div className="customer-hero__inner">
              <div className="customer-hero__identity">
                <span aria-hidden="true" className="customer-hero__avatar">
                  <UserOutlined />
                </span>
                <div>
                  <span className="customer-hero__eyebrow">
                    Service center / profil pelanggan
                  </span>
                  <h1>{customer.name || 'Pelanggan'}</h1>
                  <p>
                    {customer.customer?.company_name || 'Pelanggan service'}
                    {branchNames ? ` · ${branchNames}` : ''}
                  </p>
                </div>
              </div>
              <Space wrap>
                {canEdit && (
                  <Button
                    type="primary"
                    icon={<EditOutlined />}
                    onClick={() => setProfileOpen(true)}
                  >
                    Edit Profil
                  </Button>
                )}
                <Button
                  loading={exporting}
                  onClick={downloadProfile}
                  icon={<DownloadOutlined />}
                >
                  Export Profil Excel
                </Button>
              </Space>
            </div>
          </Card>

          <ActivationCard customerId={id} customerName={customer.name} />

          <Row gutter={[16, 16]}>
            <Col lg={8} xs={24} sm={12}>
              <div className="customer-stat">
                <span className="customer-stat__icon customer-stat__icon--blue">
                  <ToolOutlined />
                </span>
                <div>
                  <span>Mesin yang dapat diakses</span>
                  <strong>{summary?.machine_count ?? '-'}</strong>
                  <small>Unit terdaftar</small>
                </div>
              </div>
            </Col>
            <Col lg={8} xs={24} sm={12}>
              <div className="customer-stat">
                <span className="customer-stat__icon customer-stat__icon--teal">
                  <DatabaseOutlined />
                </span>
                <div>
                  <span>Work order yang dapat diakses</span>
                  <strong>{summary?.service_count ?? '-'}</strong>
                  <small>Seluruh status service</small>
                </div>
              </div>
            </Col>
            <Col lg={8} xs={24} sm={24}>
              <div className="customer-stat">
                <span className="customer-stat__icon customer-stat__icon--amber">
                  <CalendarOutlined />
                </span>
                <div>
                  <span>Order terakhir dibuat</span>
                  <strong className="customer-stat__date">
                    {dateTime(summary?.last_service_at)}
                  </strong>
                  <small>Berdasarkan tanggal order</small>
                </div>
              </div>
            </Col>
          </Row>
          <p className="customer-detail__hint">
            Semua mesin pelanggan ini ditampilkan. Riwayat service mengikuti hak
            akses cabang Anda.
          </p>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Section
                tone="teal"
                icon={<UserOutlined />}
                title="Informasi pelanggan"
                subtitle="Identitas dan kontak"
              >
                <div className="customer-info-grid">
                  <Field value={customer.name} label="Nama pelanggan" />
                  <Field
                    label="Perusahaan"
                    value={customer.customer?.company_name}
                  />
                  <Field label="Nomor telepon" value={customer.mobile_number} />
                  <Field label="Email" value={customer.email} />
                  <Field value={branchNames} label="Cabang terdaftar" />
                  <Field
                    label="Terdaftar sejak"
                    value={dateTime(customer.created_at, 'DD MMM YYYY')}
                  />
                  <Field label="Customer ID" value={customer.id} wide />
                </div>
              </Section>
            </Col>
            <Col xs={24} lg={12}>
              <Section
                tone="violet"
                title="Alamat pelanggan"
                icon={<EnvironmentOutlined />}
                subtitle="Lokasi yang tercatat pada profil"
              >
                <div className="customer-info-grid">
                  <Field
                    label="Alamat lengkap"
                    value={address.address_detail}
                    wide
                  />
                  <Field
                    label="Kota / kabupaten"
                    value={address.address_city}
                  />
                  <Field label="Provinsi" value={address.address_province} />
                  <Field label="Kecamatan" value={address.address_district} />
                  <Field label="Kelurahan" value={address.address_village} />
                  <Field label="Kode pos" value={address.address_postal_code} />
                </div>
              </Section>
            </Col>
          </Row>

          <Section
            extra={
              <Space wrap>
                {canEdit && (
                  <Button
                    onClick={() =>
                      setMachineModal({ open: true, machine: null })
                    }
                    type="primary"
                    icon={<PlusOutlined />}
                  >
                    Tambah Mesin
                  </Button>
                )}
                <PrintMachineLabelsButton
                  machineIds={selectedIds}
                  disabled={!selectedIds.length}
                >
                  Cetak Terpilih ({selectedIds.length})
                </PrintMachineLabelsButton>
                <PrintMachineLabelsButton customerId={id}>
                  Cetak Semua Label
                </PrintMachineLabelsButton>
              </Space>
            }
            tone="amber"
            title="Mesin pelanggan"
            icon={<ApartmentOutlined />}
            subtitle="Pilih satu unit untuk melihat riwayat service berdasarkan mesin"
          >
            <TableMachine
              page={page}
              customerId={id}
              canEdit={canEdit}
              machines={machines}
              onChanged={refetch}
              canDelete={canDelete}
              onPageChange={setPage}
              onSelect={selectMachine}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              selectedMachineId={selectedMachine?.id}
              onEdit={(machine) => setMachineModal({ machine, open: true })}
            />
          </Section>

          <div ref={historyRef} className="customer-history-anchor">
            <Section
              extra={
                selectedMachine && (
                  <Button onClick={() => setSelectedMachine(null)}>
                    Tampilkan semua mesin
                  </Button>
                )
              }
              title="Riwayat service"
              icon={<HistoryOutlined />}
              subtitle="Daftar pekerjaan dan ekspor sesuai mesin yang dipilih"
            >
              <div
                className={`customer-history-filter${selectedMachine ? ' customer-history-filter--active' : ''}`}
              >
                <span>
                  {selectedMachine
                    ? 'RIWAYAT UNIT TERPILIH'
                    : 'MENAMPILKAN SEMUA MESIN'}
                </span>
                <strong>
                  {selectedMachine ? selectedName : 'Seluruh riwayat pelanggan'}
                </strong>
                {selectedMachine && (
                  <small>
                    Nomor seri:{' '}
                    {selectedMachine.serial_number || 'Tidak tercatat'}
                  </small>
                )}
              </div>
              <TableRepairHistory
                userId={id}
                machineId={selectedMachine?.id}
                key={selectedMachine?.id || 'all'}
              />
            </Section>
          </div>
        </div>
      )}

      <EditProfileModal
        open={profileOpen}
        customer={customer}
        onUpdated={refetch}
        onClose={() => setProfileOpen(false)}
      />
      <MachineFormModal
        customerId={id}
        onSaved={refetch}
        open={machineModal.open}
        machine={machineModal.machine}
        onClose={() => setMachineModal({ open: false, machine: null })}
      />
    </LayoutContainer>
  );
};

export default CustomerView;
