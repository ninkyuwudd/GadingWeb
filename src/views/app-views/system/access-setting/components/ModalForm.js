import React, { useMemo, useEffect } from 'react';

import i18n from 'lang';
import { message } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { Form, Input, Modal, Switch, Button, Skeleton } from 'antd';
import { useAddRole, useUpdateRole, useGetRoleDetail } from 'services/api/role';

import SelectAccess from './SelectAccess';

const ModalForm = ({ open, onClose, selected, isEditing, onSuccess }) => {
  const { t } = i18n;
  const [form] = Form.useForm();

  const { data, isFetching } = useGetRoleDetail({ role_id: selected?.id });

  const roleDetail = useMemo(
    () => data?.data_body?.role ?? {},
    [data?.data_body?.role]
  );

  useEffect(() => {
    if (!open) return;
    if (roleDetail.id) {
      form.setFieldsValue({
        is_active: !!roleDetail.is_active,
        name_alias: roleDetail.name_alias,
        description: roleDetail.description,
        access_menus: roleDetail.access_menus || [],
      });
    } else {
      form.resetFields();
    }
  }, [form, roleDetail, open]);

  const { mutate: addRole, isPending: isPendingAddRole } = useAddRole({
    onSuccess: () => {
      message.success('Tambah akses berhasil!');
      onClose();
      onSuccess();
    },
  });

  const { mutate: updateRole, isPending: isPendingUpdateRole } = useUpdateRole({
    onSuccess: () => {
      message.success('Ubah akses berhasil!');
      onClose();
      onSuccess();
    },
  });

  const onFinish = (values) => {
    const body = {
      name_alias: values.name_alias,
      description: values.description,
      is_active: values.is_active ? 1 : 0,
      access_menus: values.access_menus || [],
    };

    if (selected.id) {
      updateRole({
        role_id: selected.id,
        body: { ...body, permission_ids: [] },
      });
    } else {
      addRole({ body });
    }
  };

  return (
    <Modal
      title={
        <h4 className="text-primary">
          {t('accessSetting.formModal.modalTitle', {
            action: isEditing ? 'Ubah' : 'Tambah',
          })}
        </h4>
      }
      footer={[
        <Button key="back" onClick={onClose}>
          {t('accessSetting.formModal.backButton.label')}
        </Button>,
        <Button
          key="save"
          type="primary"
          htmlType="submit"
          form="accessForm"
          loading={isPendingAddRole || isPendingUpdateRole}
        >
          {t('accessSetting.formModal.saveButton.label')}
        </Button>,
      ]}
      open={open}
      onCancel={onClose}
    >
      {isFetching && <Skeleton />}
      <Form
        form={form}
        id="accessForm"
        layout="vertical"
        hidden={isFetching}
        onFinish={onFinish}
        initialValues={{ is_active: 1 }}
      >
        <Form.Item
          name="name_alias"
          rules={FORM_RULES.REQUIRED}
          label={t('accessSetting.formModal.form.accessName.label')}
        >
          <Input
            placeholder={t(
              'accessSetting.formModal.form.accessName.placeholder'
            )}
          />
        </Form.Item>
        <Form.Item
          name="description"
          rules={FORM_RULES.REQUIRED}
          label={t('accessSetting.formModal.form.description.label')}
        >
          <Input.TextArea
            placeholder={t(
              'accessSetting.formModal.form.description.placeholder'
            )}
          />
        </Form.Item>
        <Form.Item
          name="is_active"
          label={t('accessSetting.formModal.form.status.label')}
        >
          <Switch
            checkedChildren={t(
              'accessSetting.formModal.form.status.checkedChildren'
            )}
            unCheckedChildren={t(
              'accessSetting.formModal.form.status.unCheckedChildren'
            )}
          />
        </Form.Item>
        <Form.Item
          name="access_menus"
          label={t('accessSetting.formModal.form.accessRight.label')}
        >
          <SelectAccess />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalForm;
