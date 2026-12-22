import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import _ from 'lodash';
import { Col, Form } from 'antd';
import { Row, Card } from 'antd';
import { Input, Button } from 'antd';
import { Alert, message } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { usePreRegisterCustomer } from 'services/api/user';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import SelectVillage from 'components/shared-components/Select/Region/SelectVillage';
import SelectRegency from 'components/shared-components/Select/Region/SelectRegency';
import SelectProvince from 'components/shared-components/Select/Region/SelectProvince';
import SelectDistrict from 'components/shared-components/Select/Region/SelectDistrict';

import MachineForm from './components/MachineForm';

const AddCustomer = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [form] = Form.useForm();
  const address_province_id = Form.useWatch('address_province_id', form);
  const address_city_id = Form.useWatch('address_city_id', form);
  const address_district_id = Form.useWatch('address_district_id', form);

  // The customer is pre-registered: e-mail, WhatsApp number and password are
  // filled in by the customer when activating the account on site.
  const { mutate: AddCustomer, isPending: isLoadingAdd } =
    usePreRegisterCustomer({
      onSuccess: (res) => {
        message.success('Customer dibuat. Cetak QR Aktivasi dan label mesin.');
        navigate(`${APP_PREFIX_PATH}/customer/${res?.data_body?.user?.id}`);
      },
    });

  const onSubmit = (values) => {
    if (!rows?.length) {
      message.error('Mesin harus diisi');
      return;
    }

    const body = {
      full_name: values.full_name,
      branch_id: values.branch_id,
      address_city: values.address_city,
      company_name: values.company_name,
      address_detail: values.address_detail,
      address_village: values.address_village,
      address_city_id: values.address_city_id,
      address_district: values.address_district,
      address_province: values.address_province,
      address_village_id: values.address_village_id,
      address_postal_code: values.address_postal_code,
      address_district_id: values.address_district_id,
      address_province_id: values.address_province_id,
      machines: _.map(rows, (item) => ({
        serial_number: item.serial_number,
        purchased_date: item.purchased_date,
        master_machine_id: item.master_machine_id,
      })),
    };
    AddCustomer({ body });
  };

  return (
    <LayoutContainer
      goBack={`${APP_PREFIX_PATH}/customer/add`}
      breadcrumbs={['Customer', 'Buat Customer']}
    >
      <Card>
        <Form
          // initialValues={{
          //   full_name: 'Maul',
          //   address_city_id: '1103',
          //   address_province_id: '11',
          //   email: 'maul@mailinator.com',
          //   address_detail: 'Jl. Nonong',
          //   mobile_number: '083283823828',
          //   address_district_id: '110304',
          //   address_postal_code: '8382832',
          //   address_village_id: '1103042002',
          //   company_name: 'Maulana Corporation',
          //   branch_id: '585a7995-1a91-464f-aeb3-5ef47d4985cc',
          // }}
          form={form}
          layout="vertical"
          onFinish={onSubmit}
        >
          <h4 className="text-primary">Data Customer</h4>
          <Alert
            type="info"
            className="mb-3"
            message="Email, nomor WhatsApp, dan password diisi customer sendiri saat aktivasi akun di lokasi (dibantu teknisi). Setelah disimpan, cetak QR Aktivasi dan label QR mesin dari halaman detail customer."
            showIcon
          />
          <Row gutter={16}>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="full_name"
                label="Nama Lengkap"
                rules={FORM_RULES.REQUIRED}
              >
                <Input placeholder="Masukan nama lengkap" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="company_name"
                label="Nama Perusahaan"
                rules={FORM_RULES.REQUIRED}
              >
                <Input placeholder="Masukan nama perusahaan" />
              </Form.Item>
            </Col>
          </Row>
          <h4 className="text-primary">Data Lokasi</h4>
          <Row gutter={16}>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Province'}
                rules={FORM_RULES.REQUIRED}
                name={'address_province_id'}
              >
                <SelectProvince
                  onChange={(_, opt) => {
                    form.setFieldValue('address_province', opt?.label);
                    form.resetFields([
                      'address_city_id',
                      'address_district_id',
                      'address_village_id',
                      'address_city',
                      'address_district',
                      'address_village',
                    ]);
                  }}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'City'}
                name={'address_city_id'}
                rules={FORM_RULES.REQUIRED}
              >
                <SelectRegency
                  onChange={(_, opt) => {
                    form.setFieldValue('address_city', opt?.label);
                    form.resetFields([
                      'address_district_id',
                      'address_village_id',
                      'address_district',
                      'address_village',
                    ]);
                  }}
                  provinceCode={address_province_id}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'District'}
                rules={FORM_RULES.REQUIRED}
                name={'address_district_id'}
              >
                <SelectDistrict
                  onChange={(_, opt) => {
                    form.setFieldValue('address_district', opt?.label);
                    form.resetFields(['address_village_id', 'address_village']);
                  }}
                  regencyCode={address_city_id}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label={'Sub District'}
                rules={FORM_RULES.REQUIRED}
                name={'address_village_id'}
              >
                <SelectVillage
                  onChange={(_, opt) =>
                    form.setFieldsValue({
                      address_village: opt?.label,
                      address_postal_code: opt?.data?.postalCode,
                    })
                  }
                  districtCode={address_district_id}
                />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                label="Kode Pos"
                name="address_postal_code"
                rules={FORM_RULES.REQUIRED}
              >
                <Input placeholder="Masukan kode pos" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="branch_id"
                label="Cabang GM Terdekar"
                rules={FORM_RULES.REQUIRED}
              >
                <SelectBranch />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="address_detail"
                label="Alamat Lengkap"
                rules={FORM_RULES.REQUIRED}
              >
                <Input.TextArea placeholder="Masukan alamat lengkap" />
              </Form.Item>
            </Col>
          </Row>
          <MachineForm rows={rows} setRows={setRows} />
          <br />
          <div className="float-right">
            <Button type="primary" htmlType="submit" loading={isLoadingAdd}>
              Simpan Customer
            </Button>
          </div>
        </Form>
      </Card>
    </LayoutContainer>
  );
};

export default AddCustomer;
