import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import _ from 'lodash';
import { message } from 'antd';
import { Col, Form } from 'antd';
import { Row, Card } from 'antd';
import { Input, Button } from 'antd';
import { useAddCustomer } from 'services/api/user';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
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

  const { mutate: AddCustomer, isPending: isLoadingAdd } = useAddCustomer({
    onSuccess: () => {
      message.success('Tambah customer berhasil!');
      navigate(`${APP_PREFIX_PATH}/customer`);
    },
  });

  const onSubmit = (values) => {
    if (!rows?.length) {
      message.error('Mesin harus diisi');
      return;
    }

    const body = {
      email: values.email,
      full_name: values.full_name,
      branch_id: values.branch_id,
      address_city: values.address_city,
      company_name: values.company_name,
      mobile_number: values.mobile_number,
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
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                name="email"
                label="Email"
                rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
              >
                <Input placeholder="Masukan email" />
              </Form.Item>
            </Col>
            <Col lg={8} xl={6} sm={12} span={24}>
              <Form.Item
                rules={[
                  ...FORM_RULES.REQUIRED,
                  ...FORM_RULES.MOBILE_PHONE_NUMBER,
                ]}
                label="No. Hp"
                name="mobile_number"
              >
                <Input placeholder="Masukan no. hp" />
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
                  onChange={() =>
                    form.resetFields([
                      'address_city_id',
                      'address_district_id',
                      'address_village_id',
                    ])
                  }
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
                  onChange={() =>
                    form.resetFields([
                      'address_district_id',
                      'address_village_id',
                    ])
                  }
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
                  regencyCode={address_city_id}
                  onChange={() => form.resetFields(['address_village_id'])}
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
                    form.setFieldValue(
                      'address_postal_code',
                      opt?.data?.postalCode
                    )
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
              Simpan Booking
            </Button>
          </div>
        </Form>
      </Card>
    </LayoutContainer>
  );
};

export default AddCustomer;
