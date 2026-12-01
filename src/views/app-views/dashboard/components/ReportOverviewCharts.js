import React from 'react';
import ReactApexChart from 'react-apexcharts';

import { Col, Row, Card, Alert, Empty, Statistic } from 'antd';
import {
  useSlaBilling,
  useAdvancedReport,
  useOperationsReport,
  useQualityWorkflows,
} from 'services/api/dashboard';

const ChartCard = ({
  title,
  error,
  labels,
  series,
  loading,
  description,
  height = 265,
  currency = false,
}) => {
  const hasData = series.some((line) =>
    line.data.some((value) => Number(value) > 0)
  );
  const formatMoney = (value) =>
    new Intl.NumberFormat('id-ID', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  return (
    <Card title={title} loading={loading} style={{ height: '100%' }}>
      <p className="text-muted">{description}</p>
      {error ? (
        <Alert
          type="error"
          message="Ringkasan tidak dapat dimuat. Coba persempit periode atau periksa backend."
          showIcon
        />
      ) : hasData ? (
        <ReactApexChart
          options={{
            dataLabels: { enabled: false },
            legend: { position: 'bottom' },
            chart: { toolbar: { show: false } },
            colors: ['#3182ce', '#38a169', '#ed8936', '#9f7aea'],
            plotOptions: { bar: { borderRadius: 3, horizontal: true } },
            xaxis: {
              categories: labels,
              labels: {
                formatter: currency ? formatMoney : (v) => Number(v).toFixed(0),
              },
            },
            tooltip: currency
              ? {
                  y: {
                    formatter: (v) =>
                      new Intl.NumberFormat('id-ID', {
                        currency: 'IDR',
                        style: 'currency',
                      }).format(v),
                  },
                }
              : {},
          }}
          type="bar"
          height={height}
          series={series}
        />
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Belum ada data untuk ditampilkan"
        />
      )}
    </Card>
  );
};

const ReportOverviewCharts = ({
  params,
  performance,
  hasExtraFilters,
  performanceError,
  performanceLoading,
}) => {
  const common = {
    date_to: params.date_to,
    date_from: params.date_from,
    branch_ids: params.branch_ids,
  };
  const advancedQuery = useAdvancedReport({
    ...common,
    repeat_days: 30,
    inactive_days: 90,
  });
  const operationsQuery = useOperationsReport(common);
  const qualityQuery = useQualityWorkflows({ ...common, repeat_days: 30 });
  const slaQuery = useSlaBilling(common);
  const advanced = advancedQuery.data?.data_body;
  const operations = operationsQuery.data?.data_body;
  const quality = qualityQuery.data?.data_body;
  const sla = slaQuery.data?.data_body;
  const technicians = [...(performance?.technicians || [])]
    .filter((row) => row.completed_in_period || row.active_at_cutoff)
    .sort(
      (a, b) =>
        b.completed_in_period +
        b.active_at_cutoff -
        (a.completed_in_period + a.active_at_cutoff)
    )
    .slice(0, 6);
  const machines = [...(performance?.machines || [])]
    .filter((row) => row.service_count > 0)
    .sort((a, b) => b.service_count - a.service_count)
    .slice(0, 6);
  const visitLabels = ['Sudah tiba', 'Belum ada check-in', 'Batal / ditolak'];
  const visits = visitLabels.map(
    (label) =>
      (performance?.visits || []).filter((row) => row.visit_status === label)
        .length
  );
  const issueCounts = (operations?.issue_counts || [])
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const slaLabels = [
    'Memenuhi',
    'Terlambat',
    'Berjalan',
    'Menunggu pelanggan',
    'Tidak diketahui',
    'Batal / ditolak',
    'Belum diterima',
  ];
  const slaStates = [
    'met',
    'late',
    'running',
    'paused',
    'unknown',
    'excluded',
    'not_started',
  ];
  const countSla = (field) =>
    slaStates.map(
      (state) => (sla?.sla || []).filter((row) => row[field] === state).length
    );
  const claimStates = ['pending', 'approved', 'rejected'];
  const complaintStates = [
    'new',
    'processing',
    'waiting_customer',
    'resolved',
    'cancelled',
  ];
  const events = [
    ['status', 'Perubahan status'],
    ['assignment', 'Penugasan'],
    ['branch', 'Perubahan cabang'],
    ['classification', 'Klasifikasi'],
    ['export', 'Ekspor'],
  ];
  const money = (v) =>
    new Intl.NumberFormat('id-ID', {
      currency: 'IDR',
      style: 'currency',
    }).format(Number(v));
  return (
    <>
      <Card title="Ringkasan laporan">
        <p className="mb-0">
          Grafik menggunakan periode dan cabang yang dipilih. Pelanggan tidak
          aktif dihitung 90 hari; kandidat service ulang menggunakan 30 hari.
          Detail dan ekspor tersedia pada menu Laporan.
        </p>
        {hasExtraFilters && (
          <Alert
            type="info"
            className="mt-3"
            message="Filter teknisi, jenis layanan dan status hanya berlaku pada grafik performa, kunjungan dan mesin. Grafik laporan lainnya menggunakan periode dan cabang."
            showIcon
          />
        )}
      </Card>
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              {
                name: 'Selesai dalam periode',
                data: technicians.map((r) => r.completed_in_period),
              },
              {
                name: 'Aktif pada cutoff',
                data: technicians.map((r) => r.active_at_cutoff),
              },
            ]}
            error={performanceError}
            loading={performanceLoading}
            title="Produktivitas teknisi"
            labels={technicians.map((r) => r.name)}
            description="Enam teknisi dengan pekerjaan terbanyak: selesai dalam periode dan aktif pada cutoff; penugasan mengikuti data saat ini."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            labels={visitLabels}
            error={performanceError}
            title="Kunjungan teknisi"
            loading={performanceLoading}
            series={[{ data: visits, name: 'Kunjungan' }]}
            description="Jadwal atau waktu tiba dalam periode; belum check-in berarti waktu tiba belum tercatat."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              { name: 'Order', data: machines.map((r) => r.service_count) },
            ]}
            labels={machines.map(
              (r) => `${r.name || 'Mesin'}${r.serial ? ` · ${r.serial}` : ''}`
            )}
            error={performanceError}
            loading={performanceLoading}
            title="Riwayat service mesin"
            description="Maksimal enam unit mesin dengan order terbanyak yang dibuat dalam periode."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              {
                name: 'Pelanggan',
                data: [
                  advanced?.customers?.active || 0,
                  advanced?.customers?.new || 0,
                  advanced?.customers?.repeat || 0,
                  advanced?.customers?.inactive_count || 0,
                ],
              },
            ]}
            title="Data pelanggan"
            error={advancedQuery.isError}
            loading={advancedQuery.isFetching}
            labels={['Aktif', 'Baru', 'Repeat order', 'Tidak aktif ≥ 90 hari']}
            description="Pelanggan aktif, baru, repeat order, dan tidak aktif 90 hari. Kategori dapat saling tumpang tindih."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            title="Jenis kerusakan"
            error={operationsQuery.isError}
            loading={operationsQuery.isFetching}
            labels={issueCounts.map((r) => r.label)}
            series={[{ name: 'Order', data: issueCounts.map((r) => r.count) }]}
            description="Kategori kerusakan terbanyak pada order periode, termasuk yang belum dikategorikan."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            labels={[
              '1 bintang',
              '2 bintang',
              '3 bintang',
              '4 bintang',
              '5 bintang',
            ]}
            series={[
              {
                name: 'Rating',
                data: (advanced?.satisfaction?.distribution || []).map(
                  (r) => r.count
                ),
              },
            ]}
            title="Kepuasan pelanggan"
            error={advancedQuery.isError}
            loading={advancedQuery.isFetching}
            description={`Distribusi rating bulat 1–5 berdasarkan tanggal review. Rating rata-rata: ${advanced?.satisfaction?.average ?? '-'}/5; rating pecahan: ${advanced?.satisfaction?.fractional_ratings ?? '-'}.`}
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              {
                name: 'Klaim',
                data: claimStates.map(
                  (status) =>
                    (quality?.claims || []).filter((r) => r.status === status)
                      .length
                ),
              },
            ]}
            title="Repeat service dan garansi"
            error={qualityQuery.isError || advancedQuery.isError}
            labels={['Menunggu pemeriksaan', 'Diterima', 'Ditolak']}
            loading={qualityQuery.isFetching || advancedQuery.isFetching}
            description={`Kandidat service ulang 30 hari: ${advanced?.repeat_service?.candidates ?? '-'} dari ${advanced?.repeat_service?.eligible_orders ?? '-'} order yang dapat dievaluasi. Grafik menunjukkan status klaim garansi yang sudah dicatat.`}
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            labels={[
              'Baru',
              'Diproses',
              'Menunggu pelanggan',
              'Selesai',
              'Dibatalkan',
            ]}
            series={[
              {
                name: 'Komplain',
                data: complaintStates.map(
                  (status) =>
                    (quality?.complaints || []).filter(
                      (r) => r.status === status
                    ).length
                ),
              },
            ]}
            title="Penanganan komplain"
            error={qualityQuery.isError}
            loading={qualityQuery.isFetching}
            description="Status komplain yang dicatat untuk order pada periode; review tidak otomatis menjadi komplain."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              { name: 'Respons', data: countSla('response_state') },
              { name: 'Penyelesaian', data: countSla('resolution_state') },
            ]}
            height={315}
            labels={slaLabels}
            title="Status dan SLA"
            error={slaQuery.isError}
            loading={slaQuery.isFetching}
            description="Status SLA respons dan penyelesaian untuk order yang dibuat dalam periode, dihitung sampai cutoff."
          />
        </Col>
        <Col xs={24} xl={12}>
          <ChartCard
            series={[
              {
                name: 'Aktivitas',
                data: events.map(
                  ([key]) => operations?.activity_counts?.[key] || 0
                ),
              },
            ]}
            title="Aktivitas sistem"
            error={operationsQuery.isError}
            labels={events.map((r) => r[1])}
            loading={operationsQuery.isFetching}
            description="Jumlah kejadian dalam periode. Ekspor lintas cabang hanya dihitung saat semua cabang dipilih."
          />
        </Col>
        <Col xs={24} xl={12}>
          <Card
            style={{ height: '100%' }}
            loading={slaQuery.isFetching}
            title="Tagihan dan pembayaran"
          >
            <p className="text-muted">
              Tagihan dan pembayaran dihitung dalam periode; sisa mencakup
              seluruh tagihan aktif sampai cutoff. Pembayaran lama belum
              otomatis dimasukkan.
            </p>
            {slaQuery.isError ? (
              <Alert
                type="error"
                message="Ringkasan tagihan tidak dapat dimuat."
                showIcon
              />
            ) : (
              <>
                <Row gutter={[16, 24]}>
                  <Col xs={24} md={12}>
                    <Statistic
                      formatter={money}
                      title="Tagihan terbit dalam periode"
                      value={sla?.billing_summary?.billed_period ?? 0}
                    />
                  </Col>
                  <Col xs={24} md={12}>
                    <Statistic
                      formatter={money}
                      title="Pembayaran diterima dalam periode"
                      value={sla?.billing_summary?.received_period ?? 0}
                    />
                  </Col>
                  <Col xs={24}>
                    <Statistic
                      formatter={money}
                      title="Sisa tagihan sampai cutoff"
                      value={sla?.billing_summary?.outstanding_at_cutoff ?? 0}
                    />
                  </Col>
                </Row>
                {(Number(sla?.billing_summary?.billed_period) > 0 ||
                  Number(sla?.billing_summary?.received_period) > 0) && (
                  <ReactApexChart
                    series={[
                      {
                        name: 'Nominal (Rp)',
                        data: [
                          Number(sla?.billing_summary?.billed_period || 0),
                          Number(sla?.billing_summary?.received_period || 0),
                        ],
                      },
                    ]}
                    options={{
                      dataLabels: { enabled: false },
                      chart: { toolbar: { show: false } },
                      tooltip: { y: { formatter: money } },
                      plotOptions: {
                        bar: { borderRadius: 3, horizontal: true },
                      },
                      xaxis: {
                        categories: ['Tagihan terbit', 'Pembayaran diterima'],
                        labels: {
                          formatter: (v) =>
                            new Intl.NumberFormat('id-ID', {
                              notation: 'compact',
                            }).format(v),
                        },
                      },
                    }}
                    type="bar"
                    height={170}
                  />
                )}
                <small>
                  Jumlah pembayaran dapat mencakup tagihan yang terbit sebelum
                  periode ini.
                </small>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ReportOverviewCharts;
