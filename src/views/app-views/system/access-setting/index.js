import React from 'react';

import _ from 'lodash';
import i18n from 'lang';
import { Input } from 'antd';
import { Select } from 'antd';
import { Tooltip } from 'antd';
import { Form, Button } from 'antd';
import { Col, Row, Card, Table } from 'antd';
import { useGetRole } from 'services/api/role';
import { EyeOutlined } from '@ant-design/icons';
import { PlusCircleOutlined } from '@ant-design/icons';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import ModalForm from './components/ModalForm';

const AccessSetting = () => {
  const { t } = i18n;
  const { open, onOpen, onClose, selected, isEditing, onSelected } =
    useSelectedDisclosure();

  const [form] = Form.useForm();
  const keyword = Form.useWatch('keyword', form);
  const status = Form.useWatch('status', form);

  const {
    refetch,
    isFetching,
    data: roleResponse,
  } = useGetRole({
    params: {
      keyword: keyword || undefined,
      is_active: _.isNumber(status) ? status : undefined,
    },
  });

  const roles = roleResponse?.data_body?.roles ?? [];
  const rows = roles?.map((item, index) => ({ ...item, number: index + 1 }));

  const columns = [
    {
      title: t('accessSetting.table.columns.action'),
      render: (row) => (
        <Tooltip title={t('accessSetting.table.action.viewButton.label')}>
          <a
            onClick={() => onSelected(row)}
            aria-label={t('accessSetting.table.action.viewButton.label')}
          >
            <EyeOutlined />
          </a>
        </Tooltip>
      ),
    },
    {
      dataIndex: 'number',
      title: t('accessSetting.table.columns.no'),
    },
    {
      dataIndex: 'name_alias',
      title: t('accessSetting.table.columns.accessName'),
    },
    {
      dataIndex: 'description',
      title: t('accessSetting.table.columns.description'),
    },
    {
      dataIndex: 'is_active',
      render: (val) => (val ? 'Aktif' : 'Nonaktif'),
      title: t('accessSetting.table.columns.status'),
    },
  ];

  return (
    <LayoutContainer
      breadcrumbs={[t('pages.system'), t('pages.accessSetting')]}
    >
      <Card>
        <Form form={form} layout="vertical">
          <Row gutter={16} align="bottom">
            <Col md={6} span={24}>
              <Form.Item
                name="keyword"
                label={t('accessSetting.filter.form.accessName.label')}
              >
                <Input
                  placeholder={t(
                    'accessSetting.filter.form.accessName.placeholder'
                  )}
                />
              </Form.Item>
            </Col>
            <Col md={6} span={24}>
              <Form.Item
                name="status"
                label={t('accessSetting.filter.form.status.label')}
              >
                <Select
                  placeholder={t(
                    'accessSetting.filter.form.status.placeholder'
                  )}
                  options={[
                    { value: 1, label: 'Aktif' },
                    { value: 0, label: 'Nonaktif' },
                  ]}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col md={12} span={24} style={{ textAlignLast: 'end' }}>
              <Form.Item>
                <Button
                  type="primary"
                  onClick={onOpen}
                  icon={<PlusCircleOutlined />}
                >
                  {t('accessSetting.filter.addButton.label')}
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <Table
          rowKey="number"
          columns={columns}
          dataSource={rows}
          loading={isFetching}
          pagination={{ hideOnSinglePage: true, showSizeChanger: false }}
        />
      </Card>
      <ModalForm
        open={open}
        onClose={onClose}
        onSuccess={refetch}
        selected={selected}
        isEditing={isEditing}
      />
    </LayoutContainer>
  );
};

export default AccessSetting;
