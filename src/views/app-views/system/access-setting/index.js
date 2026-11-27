import React from 'react';

import i18n from 'lang';
import dayjs from 'dayjs';
import { Input } from 'antd';
import { Select } from 'antd';
import { Form, Button } from 'antd';
import { faker } from '@faker-js/faker';
import { Col, Row, Card, Table } from 'antd';
import { PlusCircleOutlined } from '@ant-design/icons';
import { DATE_FORMAT_DD_MM_YYYY } from 'constants/DateConstant';
import { useSelectedDisclosure } from 'utils/hooks/useSelectedDisclosure';
import LayoutContainer from 'components/shared-components/LayoutContainer';

import ModalForm from './components/ModalForm';

const rows = Array.from({ length: 50 }, (_, index) => ({
  number: index + 1,
  status: faker.lorem.word(),
  name: faker.lorem.sentence(),
  updatedAt: faker.date.anytime(),
  description: faker.lorem.words(),
}));

const AccessSetting = () => {
  const { t } = i18n;
  const { open, onOpen, onClose, onSelected } = useSelectedDisclosure();

  const columns = [
    {
      dataIndex: 'number',
      title: t('accessSetting.table.columns.no'),
    },
    {
      dataIndex: 'name',
      title: t('accessSetting.table.columns.accessName'),
    },
    {
      dataIndex: 'description',
      title: t('accessSetting.table.columns.description'),
    },
    {
      dataIndex: 'status',
      title: t('accessSetting.table.columns.status'),
    },
    {
      dataIndex: 'updatedAt',
      title: t('accessSetting.table.columns.lastUpdate'),
      render: (value) => dayjs(value).format(DATE_FORMAT_DD_MM_YYYY),
    },
    {
      title: t('accessSetting.table.columns.action'),
      render: (row) => (
        <a onClick={() => onSelected(row)}>
          {t('accessSetting.table.action.viewButton.label')}
        </a>
      ),
    },
  ];

  return (
    <LayoutContainer
      breadcrumbs={[t('pages.system'), t('pages.accessSetting')]}
    >
      <Card>
        <Form layout="vertical">
          <Row gutter={16} align="bottom">
            <Col md={6} span={24}>
              <Form.Item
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
              <Form.Item label={t('accessSetting.filter.form.status.label')}>
                <Select
                  placeholder={t(
                    'accessSetting.filter.form.status.placeholder'
                  )}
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
        <Table rowKey="number" columns={columns} dataSource={rows} />
      </Card>
      <ModalForm open={open} onClose={onClose} />
    </LayoutContainer>
  );
};

export default AccessSetting;
