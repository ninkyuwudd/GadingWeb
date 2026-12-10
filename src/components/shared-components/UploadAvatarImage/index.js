import React from 'react';

import { Upload } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useUploadImage } from 'services/api/image';
import { compressImageFile } from 'utils/compressImage';

const UploadAvatarImage = ({ value, onChange, maxFiles = 5 }) => {
  const fileList = value || [];
  const setFileList = onChange;

  const { isPending, mutate: uploadImage } = useUploadImage({
    onSuccess: (res) => {
      const newFile = {
        status: 'done',
        url: res?.data_body?.image_url,
        uid: res?.data_body?.image_path,
        name: res?.data_body?.image_path,
      };
      setFileList([...fileList, newFile]);
    },
  });

  const onChangeFile = async (file) => {
    if (file.status === 'removed') {
      const newFileList = fileList.filter((x) => x.uid !== file.uid);
      setFileList([...newFileList]);
      return;
    }

    if (file.size) {
      // Any photo size is accepted: it is shrunk in the browser first.
      const compressed = await compressImageFile(file);
      const formData = new FormData();
      formData.append('file', compressed);
      uploadImage({ body: formData });
      return;
    }
  };

  return (
    <Upload
      fileList={fileList}
      listType="picture-card"
      beforeUpload={() => false}
      onChange={({ file }) => onChangeFile(file)}
      accept="image/jpeg,image/png,image/gif,image/webp"
    >
      {fileList.length >= maxFiles ? null : isPending ? (
        'Mengupload...'
      ) : (
        <button type="button" style={{ border: 0, background: 'none' }}>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>Upload</div>
        </button>
      )}
    </Upload>
  );
};

export default UploadAvatarImage;
