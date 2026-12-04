import React, { useState } from 'react';

import { Alert, Modal, Table, Button, Upload, message } from 'antd';
import { importUsers, downloadUserTemplate } from 'services/api/user';

const UserImport = ({ open, onClose, onImported }) => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setFile(null);
    setResult(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = async (commit) => {
    if (!file) {
      message.warning('Pilih file Excel terlebih dahulu.');
      return;
    }
    const body = new FormData();
    body.append('file', file);
    body.append('commit', commit ? '1' : '0');
    setLoading(true);
    try {
      const response = await importUsers(body);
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
      const blob = await downloadUserTemplate();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'template-impor-pengguna.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Template gagal diunduh.');
    }
  };

  const columns = [
    { width: 65, title: 'Baris', dataIndex: 'row' },
    { title: 'Nama', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Tipe', dataIndex: 'type' },
    { title: 'Cabang', dataIndex: 'branches' },
    {
      title: 'Hasil',
      render: (_, row) =>
        row.errors.length ? (
          <span className="text-danger">{row.errors.join(' ')}</span>
        ) : (
          row.status
        ),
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
      title="Import Data Pengguna"
    >
      <p>
        Unduh template, isi satu baris untuk setiap pengguna, lalu upload
        kembali. Kolom Cabang, Akses, Tipe Pengguna, dan Status sudah berupa
        pilihan (dropdown) sesuai form Tambah Pengguna. Isi Cabang 2 dan Cabang
        3 hanya jika pengguna memegang lebih dari satu cabang.
      </p>
      <p>
        Password boleh dikosongkan: sistem akan membuat password acak dan
        mengirimkannya ke email pengguna. Email yang sudah terdaftar akan
        dilewati. Maksimal 2.000 baris, file .xls atau .xlsx maksimal 5 MB.
      </p>
      <Button className="mb-3" onClick={downloadTemplate}>
        Unduh Template
      </Button>
      <div className="mb-3">
        <Upload
          beforeUpload={(selected) => {
            setFile(selected);
            setResult(null);
            return false;
          }}
          maxCount={1}
          onRemove={reset}
          accept=".xls,.xlsx"
          fileList={file ? [file] : []}
        >
          <Button disabled={loading}>Pilih File Excel</Button>
        </Upload>
      </div>
      {result && (
        <>
          <Alert
            description={
              result.committed
                ? `Impor selesai.${result.mail_failed ? ` ${result.mail_failed} email info akun gagal terkirim.` : ''} Perbaiki baris yang gagal lalu upload ulang; pengguna yang sudah dibuat akan dilewati.`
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
            scroll={{ x: 900 }}
            dataSource={result.rows}
            style={{ marginTop: 16 }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
          />
        </>
      )}
    </Modal>
  );
};

export default UserImport;
