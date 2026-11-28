import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import _ from 'lodash';
import i18n from 'lang';
import dayjs from 'dayjs';
import { message } from 'antd';
import { DatePicker } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useAddBooking } from 'services/api/booking';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useSearchUser, useGetUserDetail } from 'services/api/user';
import { Row, Col, Form, Card, Spin, Input, Button, Select } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { useSearchMachine, useGetMachineDetail } from 'services/api/machine';

const BookingAdd = () => {
  const { t } = i18n;
  const navigation = useNavigate();
  const [form] = Form.useForm();
  const user_customer_id = Form.useWatch('user_customer_id', form);
  const machine_id = Form.useWatch('machine_id', form);

  const [customerSearchValue, setCustomerSearchValue] = useState('');
  const [machineSearchValue, setMachineSearchValue] = useState('');

  const { data: searchUserResponse, isFetching: isFetchingSearchCustomer } =
    useSearchUser({
      params: {
        type: 'CUSTOMER',
        keyword: customerSearchValue || undefined,
      },
    });

  const { data: searchMachineResponse, isFetching: isFetchingSearchMachine } =
    useSearchMachine({
      enabled: !!user_customer_id,
      params: {
        size: 99999,
        user_id: user_customer_id,
        search: machineSearchValue || undefined,
      },
    });

  const customerOptions = _.map(
    searchUserResponse?.data_body?.users,
    (item) => ({
      value: item.id,
      label: item.name,
    })
  );

  const machineOptions = _.map(
    searchMachineResponse?.data_body?.machines_paginated?.data,
    (item) => ({
      value: item?.id,
      label: item?.master_machine?.name,
    })
  );

  const { data: userDetailResponse, isFetching: isFetchingUserDetail } =
    useGetUserDetail({
      user_id: user_customer_id,
    });
  const userDetail = userDetailResponse?.data_body?.user ?? {};

  const { data: mechineDetailResponse, isFetching: isFetchingMachineDetail } =
    useGetMachineDetail({
      machine_id,
    });
  const machineDetail = mechineDetailResponse?.data_body?.machine ?? {};

  const { isPending, mutate: addBooking } = useAddBooking({
    onSuccess: () => {
      message.success('Tambah booking berhasil!');
      navigation(`${APP_PREFIX_PATH}/admin-cs`);
    },
  });

  const onFinish = (values) => {
    const body = {
      problem: values.problem,
      service_type: values.services,
      machine_id: values.machine_id,
      user_customer_id: values.user_customer_id,
      booking_time: dayjs(values.booking_time).format('HH:mm:ss'),
      booking_date: dayjs(values.booking_time).format('YYYY-MM-DD'),
    };
    addBooking({ body });
  };

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.adminCs'),
        t('pages.adminCs.booking'),
        t('pages.adminCs.booking.add'),
      ]}
      goBack={`${APP_PREFIX_PATH}/admin-cs`}
    >
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ services: 'SERVICES' }}
        >
          <Form.Item
            name="user_customer_id"
            rules={FORM_RULES.REQUIRED}
            label={'Cari Nama Customer'}
          >
            <Select
              filterOption={false}
              placeholder={'Pilih'}
              options={customerOptions}
              onSearch={setCustomerSearchValue}
              loading={isFetchingSearchCustomer}
              showSearch
            />
          </Form.Item>
          <h4 className="text-primary">Data Customer</h4>
          <Spin spinning={isFetchingUserDetail}>
            <Row gutter={16} align="bottom">
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Customer Name'}>
                  {userDetail.name || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Company Name'}>
                  {userDetail.customer?.company_name || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Email'}>{userDetail.email || '-'}</Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Phone Number'}>
                  {userDetail.mobile_number || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Branch'}>
                  {userDetail.branches?.length ? (
                    <div>
                      {userDetail.branches.map((branch, index) => (
                        <div key={index}>{branch.name}</div>
                      ))}
                    </div>
                  ) : (
                    '-'
                  )}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Province'}>
                  {userDetail.profile?.address_province || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'City'}>
                  {userDetail.profile?.address_city || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'District'}>
                  {userDetail.profile?.address_district || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Sub District'}>
                  {userDetail.profile?.address_village || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Zip Code'}>
                  {userDetail.profile?.address_postal_code || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Street Name'}>
                  {userDetail.profile?.address_detail || '-'}
                </Form.Item>
              </Col>
            </Row>
          </Spin>
          <h4 className="text-primary">Tipe Mesin</h4>
          <Spin spinning={isFetchingMachineDetail}>
            <Row gutter={16} align="bottom">
              <Col span={24}>
                <Form.Item
                  name="machine_id"
                  label={'Cari Tipe Mesin'}
                  rules={FORM_RULES.REQUIRED}
                >
                  <Select
                    filterOption={false}
                    placeholder={'Pilih'}
                    options={machineOptions}
                    onSearch={setMachineSearchValue}
                    loading={isFetchingSearchMachine}
                    showSearch
                  />
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Machine Name'}>
                  {machineDetail?.master_machine?.name || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Machine Code'}>
                  {machineDetail?.master_machine?.code || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Serial Name'}>
                  {machineDetail.serial_number || '-'}
                </Form.Item>
              </Col>
              <Col lg={8} xl={6} sm={12} span={24}>
                <Form.Item label={'Buy Date'}>
                  {machineDetail.purchased_date
                    ? dayjs(machineDetail.purchased_date).format('DD-MM-YYYY')
                    : '-'}
                </Form.Item>
              </Col>
            </Row>
          </Spin>
          <h4 className="text-primary">Booking Schedule</h4>
          <Row gutter={16} align="bottom">
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="booking_date"
                label={'Tgl. Booking'}
                rules={FORM_RULES.REQUIRED}
              >
                <DatePicker className="w-100" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="booking_time"
                label={'Waktu Booking'}
                rules={FORM_RULES.REQUIRED}
              >
                <DatePicker.TimePicker
                  format="HH:mm"
                  className="w-100"
                  showTime={{ defaultValue: dayjs('00:00:00', 'HH:mm') }}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="services"
                label={'Layanan'}
                rules={FORM_RULES.REQUIRED}
              >
                <Select
                  options={[
                    { value: 'SERVICES', label: 'SERVICES' },
                    { value: 'NEW_INSTALL', label: 'NEW INSTALL' },
                  ]}
                  placeholder={'Pilih'}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item noStyle shouldUpdate>
                {({ getFieldValue }) =>
                  getFieldValue('services') === 'SERVICES' && (
                    <Form.Item
                      name="problem"
                      label={'Problem'}
                      rules={FORM_RULES.REQUIRED}
                    >
                      <Input.TextArea placeholder="Masukan keterangan" />
                    </Form.Item>
                  )
                }
              </Form.Item>
            </Col>
          </Row>
          <div className="float-right">
            <Button type="primary" htmlType="submit" loading={isPending}>
              Simpan Booking
            </Button>
          </div>
        </Form>
      </Card>
    </LayoutContainer>
  );
};

export default BookingAdd;
