import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import React, { useMemo, useState, useEffect } from 'react';

import _ from 'lodash';
import i18n from 'lang';
import dayjs from 'dayjs';
import { Select } from 'antd';
import { message } from 'antd';
import { DatePicker } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { Col, Row, Form, Card, Input, Button } from 'antd';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import { useSearchMachine, useGetMachineDetail } from 'services/api/machine';
import { useUpdateBooking, useGetBookingDetail } from 'services/api/booking';
import SelectRegency from 'components/shared-components/Select/Region/SelectRegency';
import SelectVillage from 'components/shared-components/Select/Region/SelectVillage';
import SelectProvince from 'components/shared-components/Select/Region/SelectProvince';
import SelectDistrict from 'components/shared-components/Select/Region/SelectDistrict';
import {
  useGetRegencyDetail,
  useGetVillageDetail,
  useGetDistrictDetail,
  useGetProvinceDetail,
} from 'services/api/master-data/region';

const BookingEdit = () => {
  const navigation = useNavigate();

  const { t } = i18n;
  const { id } = useParams();
  const [form] = Form.useForm();
  const customer = Form.useWatch('customer', form);

  const { data: provinceDetailResponse } = useGetProvinceDetail({
    code: customer?.address_province_id,
  });

  const { data: regencyDetailResponse } = useGetRegencyDetail({
    code: customer?.address_city_id,
  });

  const { data: districtDetailResponse } = useGetDistrictDetail({
    code: customer?.address_district_id,
  });

  const { data: villageDetailResponse } = useGetVillageDetail({
    code: customer?.address_village_id,
  });

  const { data: bookingResponse, isFetching: isFetchingBookingDetail } =
    useGetBookingDetail({ service_id: id });

  const bookingDetail = useMemo(
    () => bookingResponse?.data_body?.service ?? {},
    [bookingResponse?.data_body?.service]
  );

  //machine
  const machine_id = Form.useWatch('machine_id', form);
  const [machineSearchValue, setMachineSearchValue] = useState('');
  const { data: searchMachineResponse, isFetching: isFetchingSearchMachine } =
    useSearchMachine({
      enabled: !!bookingDetail?.customer?.id,
      params: {
        size: 99999,
        user_id: bookingDetail?.customer?.id,
        search: machineSearchValue || undefined,
      },
    });
  const machineOptions = _.map(
    searchMachineResponse?.data_body?.machines_paginated?.data,
    (item) => ({
      value: item?.id,
      label: item?.master_machine?.name,
    })
  );

  const { data: mechineDetailResponse } = useGetMachineDetail({
    machine_id,
  });
  const machineDetail = mechineDetailResponse?.data_body?.machine ?? {};

  useEffect(() => {
    if (bookingDetail.id) {
      form.setFieldsValue({
        booking_code: bookingDetail.booking_code,
        booking_date: bookingDetail.booking_datetime
          ? dayjs(bookingDetail.booking_datetime)
          : null,
        schedule_datetime: bookingDetail.detail?.schedule_datetime
          ? dayjs(bookingDetail.detail.schedule_datetime)
          : null,
        machine: {
          type: machineDetail?.master_machine?.code,
          serial_number: bookingDetail.machine?.serial_number,
          purchased_date: bookingDetail.machine?.purchased_date
            ? dayjs(machineDetail.machine?.purchased_date)
            : null,
        },
        customer: {
          name: bookingDetail.customer?.name,
          email: bookingDetail.customer?.email,
          company_name: bookingDetail.customer?.company_name,
          mobile_number: bookingDetail.customer?.mobile_number,
          address_detail: bookingDetail.customer?.address_detail,
          address_postal_code: bookingDetail.customer?.address_postal_code,
          address_city_id: bookingDetail.customer?.address_city_id
            ? String(bookingDetail.customer?.address_city_id)
            : null,
          address_village_id: bookingDetail.customer?.address_village_id
            ? String(bookingDetail.customer?.address_village_id)
            : null,
          address_district_id: bookingDetail.customer?.address_district_id
            ? String(bookingDetail.customer?.address_district_id)
            : null,
          address_province_id: bookingDetail.customer?.address_province_id
            ? String(bookingDetail.customer?.address_province_id)
            : null,
        },
      });
    }
  }, [
    bookingDetail,
    form,
    machineDetail.machine?.purchased_date,
    machineDetail?.master_machine?.code,
  ]);

  const { mutate: updateBooking, isPending: isPendingUpdateBooking } =
    useUpdateBooking({
      onSuccess: () => {
        message.success('Ubah booking berhasil!');
        navigation(`${APP_PREFIX_PATH}/admin-cs/booking/${id}`);
      },
    });

  const onFinish = (values) => {
    const body = {
      schedule_datetime: dayjs(values.schedule_datetime).format(
        'YYYY-MM-DD HH:mm:ss'
      ),
      machine: {
        machine_id: machine_id,
        // type: values.machine.type,
        // name: machineDetail?.master_machine?.name,
        serial_number: values.machine.serial_number,
        purchased_date: dayjs(values.purchased_date).format('YYYY-MM-DD'),
      },
      customer: {
        name: values.customer.name,
        email: values.customer.email,
        company_name: values.customer.company_name,
        mobile_number: values.customer.mobile_number,
        address_detail: values.customer.address_detail,
        address_city_id: values.customer.address_city_id,
        address_village_id: values.customer.address_village_id,
        address_district_id: values.customer.address_district_id,
        address_province_id: values.customer.address_province_id,
        address_postal_code: values.customer.address_postal_code,
        address_village: villageDetailResponse.data_body.village.village,
        address_city: regencyDetailResponse?.data_body?.regency?.regency,
        address_district: districtDetailResponse?.data_body?.district?.district,
        address_province: provinceDetailResponse?.data_body?.province?.province,
      },
    };
    updateBooking({ body, service_id: id });
  };

  return (
    <LayoutContainer
      breadcrumbs={[
        t('pages.adminCs'),
        t('pages.adminCs.booking'),
        t('pages.adminCs.booking.edit'),
      ]}
      goBack={`${APP_PREFIX_PATH}/admin-cs/booking/${id}`}
    >
      <Card loading={isFetchingBookingDetail}>
        <Form
          initialValues={{
            machine_id: bookingDetail?.machine?.id,
            serial_number: machineDetail?.serial_number,
            purchased_date: dayjs(bookingDetail.machine?.purchased_date),
          }}
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Row gutter={16} align="bottom">
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item name="booking_code" label={'Booking Number'}>
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Customer Name'}
                name={['customer', 'name']}
                rules={FORM_RULES.REQUIRED}
              >
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Company Name'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'company_name']}
              >
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Email'}
                name={['customer', 'email']}
                rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
              >
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                rules={[
                  ...FORM_RULES.REQUIRED,
                  ...FORM_RULES.MOBILE_PHONE_NUMBER,
                ]}
                label={'Phone Number'}
                name={['customer', 'mobile_number']}
              >
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Province'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_province_id']}
              >
                <SelectProvince
                  onChange={() =>
                    form.resetFields([
                      ['customer', 'address_city_id'],
                      ['customer', 'address_district_id'],
                      ['customer', 'address_village_id'],
                    ])
                  }
                  disabled
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'City'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_city_id']}
              >
                <SelectRegency
                  onChange={() =>
                    form.resetFields([
                      ['customer', 'address_district_id'],
                      ['customer', 'address_village_id'],
                    ])
                  }
                  provinceCode={customer?.address_province_id}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'District'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_district_id']}
              >
                <SelectDistrict
                  onChange={() =>
                    form.resetFields([['customer', 'address_village_id']])
                  }
                  regencyCode={customer?.address_city_id}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Sub District'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_village_id']}
              >
                <SelectVillage
                  onChange={(_, opt) =>
                    form.setFieldValue(
                      ['customer', 'address_postal_code'],
                      opt?.data?.postalCode
                    )
                  }
                  districtCode={customer?.address_district_id}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Zip Code'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_postal_code']}
              >
                <Input placeholder="___" disabled />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label={'Street Name'}
                rules={FORM_RULES.REQUIRED}
                name={['customer', 'address_detail']}
              >
                <Input.TextArea placeholder="___" disabled />
              </Form.Item>
            </Col>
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
                <b>{machineDetail?.master_machine?.name || '-'}</b>
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item label={'Machine Code'}>
                <b>{machineDetail?.master_machine?.code || '-'}</b>
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Serial Number'}
                rules={FORM_RULES.REQUIRED}
                name={['machine', 'serial_number']}
              >
                <Input placeholder="___" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Buy Date'}
                name={'purchased_date'}
                rules={FORM_RULES.REQUIRED}
              >
                <DatePicker className="w-100" format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="booking_date"
                label={'Booking Date'}
                rules={FORM_RULES.REQUIRED}
              >
                <DatePicker
                  className="w-100"
                  format="DD-MM-YYYY HH:mm"
                  showTime={{ defaultValue: dayjs('00:00:00', 'HH:mm') }}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Jadwal Service'}
                name="schedule_datetime"
                rules={FORM_RULES.REQUIRED}
              >
                <DatePicker
                  className="w-100"
                  format="DD-MM-YYYY HH:mm"
                  showTime={{ defaultValue: dayjs('00:00:00', 'HH:mm') }}
                />
              </Form.Item>
            </Col>
          </Row>
          <div className="text-right">
            <Button
              type="primary"
              htmlType="submit"
              loading={isPendingUpdateBooking}
            >
              Simpan Perubahan
            </Button>
          </div>
        </Form>
      </Card>
    </LayoutContainer>
  );
};

export default BookingEdit;
