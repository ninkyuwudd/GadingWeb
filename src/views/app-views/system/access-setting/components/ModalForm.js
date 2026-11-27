import React, { useState } from 'react';

import i18n from 'lang';
import { Form, Input, Modal, Switch, Button } from 'antd';

import SelectAccess from './SelectAccess';

const ModalForm = ({ open, onClose }) => {
  const { t } = i18n;
  const [selectedAccessMenus, setSelectedAccessMenus] = useState([]);
  return (
    <Modal
      title={
        <h4 className="text-primary">
          {t('accessSetting.formModal.modalTitle')}
        </h4>
      }
      footer={[
        <Button key="back" onClick={onClose}>
          {t('accessSetting.formModal.backButton.label')}
        </Button>,
        <Button key="save" type="primary">
          {t('accessSetting.formModal.saveButton.label')}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
    >
      <Form layout="vertical">
        <Form.Item label={t('accessSetting.formModal.form.accessName.label')}>
          <Input
            placeholder={t(
              'accessSetting.formModal.form.accessName.placeholder'
            )}
          />
        </Form.Item>
        <Form.Item label={t('accessSetting.formModal.form.description.label')}>
          <Input.TextArea
            placeholder={t(
              'accessSetting.formModal.form.description.placeholder'
            )}
          />
        </Form.Item>
        <Form.Item label={t('accessSetting.formModal.form.status.label')}>
          <Switch
            checkedChildren={t(
              'accessSetting.formModal.form.status.checkedChildren'
            )}
            unCheckedChildren={t(
              'accessSetting.formModal.form.status.unCheckedChildren'
            )}
          />
        </Form.Item>
        <Form.Item label={t('accessSetting.formModal.form.accessRight.label')}>
          <SelectAccess
            value={selectedAccessMenus}
            onChange={setSelectedAccessMenus}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalForm;
