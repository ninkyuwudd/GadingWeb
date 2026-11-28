import React, { useState } from 'react';

import { Alert, Modal, Table, Button, Upload, message, Checkbox } from 'antd';
import { importMachines, downloadMachineTemplate } from 'services/api/machine';

const MachineImport = ({ open, onClose, onImported }) => {
  const [file, setFile] = useState(null);
  const [useCode, setUseCode] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const close = () => {
    setFile(null);
    setUseCode(false);
    setResult(null);
    onClose();
  };

  const submit = async (commit) => {
    if (!file) {
      message.warning('Pilih file Excel terlebih dahulu.');
      return;
    }
    const body = new FormData();
    body.append('file', file);
    body.append('use_code_as_barcode', useCode ? '1' : '0');
    body.append('commit', commit ? '1' : '0');
    setLoading(true);
    try {
      const response = await importMachines(body);
      setResult(response.data_body);
      if (commit && response.data_body.imported) onImported();
    } catch (error) {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const blob = await downloadMachineTemplate();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'template-impor-mesin.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Template gagal diunduh.');
    }
  };

  const columns = [
    { width: 65, title: 'Baris', dataIndex: 'row' },
    { title: 'Kode', dataIndex: 'code' },
    { title: 'Nama', dataIndex: 'name' },
    { title: 'Kategori', dataIndex: 'category' },
    {
      title: 'Hasil',
      render: (_, row) =>
        row.errors.length ? row.errors.join(' ') : row.status,
    },
  ];

  return (
    <Modal
      footer={[
        <Button key="close" onClick={close} disabled={loading}>
          Tutup
        </Button>,
        <Button
          key="preview"
          disabled={!file}
          loading={loading}
          onClick={() => submit(false)}
        >
          Periksa File
        </Button>,
        <Button
          key="import"
          type="primary"
          loading={loading}
          onClick={() => submit(true)}
          disabled={!result || result.committed || !result.valid}
        >
          Import {result && !result.committed ? result.valid : ''} Baris Valid
        </Button>,
      ]}
      open={open}
      width={1000}
      onCancel={close}
      closable={!loading}
      maskClosable={!loading}
      title="Import Data Mesin"
    >
      <p>
        Gunakan file .xlsx maksimal 5 MB dan 5.000 baris. Kolom wajib: KodeBrg,
        NamaBrg, NamaKategori, dan Barcode. Jika tersedia, sheet SORT RESULT
        akan digunakan.
      </p>
      <p>
        Kategori yang belum ada akan dibuat otomatis. Kode yang sudah ada tidak
        akan ditimpa. NamaSubGrup dan variant tidak disimpan.
      </p>
      <Button className="mb-3" onClick={downloadTemplate}>
        Unduh Template
      </Button>
      <Upload
        onRemove={() => {
          setFile(null);
          setResult(null);
        }}
        beforeUpload={(selected) => {
          setFile(selected);
          setResult(null);
          return false;
        }}
        maxCount={1}
        accept=".xlsx"
        fileList={file ? [file] : []}
      >
        <Button disabled={loading}>Pilih File Excel</Button>
      </Upload>
      <Checkbox
        onChange={(event) => {
          setUseCode(event.target.checked);
          setResult(null);
        }}
        checked={useCode}
        disabled={loading}
        style={{ margin: '16px 0' }}
      >
        Gunakan KodeBrg sebagai barcode jika kolom Barcode kosong
      </Checkbox>
      {result && (
        <>
          <Alert
            description={
              result.committed
                ? 'Proses impor selesai. Perbaiki baris yang gagal sebelum mencoba kembali.'
                : 'Pratinjau saja, belum ada data yang disimpan.'
            }
            type={result.failed ? 'warning' : 'success'}
            message={`Total: ${result.total} | Siap: ${result.valid} | Berhasil: ${result.imported} | Gagal: ${result.failed}`}
            showIcon
          />
          <Table
            rowKey="row"
            size="small"
            columns={columns}
            scroll={{ x: 800 }}
            dataSource={result.rows}
            style={{ marginTop: 16 }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
          />
        </>
      )}
    </Modal>
  );
};

export default MachineImport;
