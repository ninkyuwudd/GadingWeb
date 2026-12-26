import React, { useMemo, useEffect } from 'react';

import _ from 'lodash';
import { message } from 'antd';
import { Modal, Input } from 'antd';
import { Col, Row, Form } from 'antd';
import { useUpdateCustomer } from 'services/api/user';
import { FORM_RULES } from 'constants/FormRulesConstant';
import SelectBranch from 'components/shared-components/Select/SelectBranch';
import SelectVillage from 'components/shared-components/Select/Region/SelectVillage';
import SelectRegency from 'components/shared-components/Select/Region/SelectRegency';
import SelectProvince from 'components/shared-components/Select/Region/SelectProvince';
import SelectDistrict from 'components/shared-components/Select/Region/SelectDistrict';
import {
  useGetVillage,
  useGetRegency,
  useGetProvince,
  useGetDistrict,
} from 'services/api/master-data/region';

// Region ids are stored as integers on the profile but the Select options use
// string codes, so coerce before prefilling or the value won't match an option.
const asCode = (value) =>
  value === null || value === undefined || value === ''
    ? undefined
    : String(value);

const EditProfileModal = ({ open, onClose, customer, onUpdated }) => {
  const [form] = Form.useForm();
  const provinceId = Form.useWatch('address_province_id', form);
  const cityId = Form.useWatch('address_city_id', form);
  const districtId = Form.useWatch('address_district_id', form);

  // Same queries (and params) the region Selects use, so react-query serves
  // them from cache. We read the lists only to resolve a code back to its name,
  // so the name columns are saved even when the admin leaves the dropdowns as is.
  const regionParams = { page: 1, limit: 999999999 };
  const { data: provinceData } = useGetProvince({ params: regionParams });
  const { data: regencyData } = useGetRegency({
    enabled: !!provinceId,
    params: { ...regionParams, provinceCode: provinceId },
  });
  const { data: districtData } = useGetDistrict({
    enabled: !!cityId,
    params: { ...regionParams, regencyCode: cityId },
  });
  const { data: villageData } = useGetVillage({
    enabled: !!districtId,
    params: { ...regionParams, districtCode: districtId },
  });

  const provinceMap = useMemo(() => {
    const out = {};
    _.forEach(provinceData?.data_body?.provinces_paginated?.data, (item) => {
      out[item.code] = item.province;
    });
    return out;
  }, [provinceData]);
  const regencyMap = useMemo(() => {
    const out = {};
    _.forEach(regencyData?.data_body?.regencies_paginated?.data, (item) => {
      out[item.code] = `${item.type} ${item.regency}`;
    });
    return out;
  }, [regencyData]);
  const districtMap = useMemo(() => {
    const out = {};
    _.forEach(districtData?.data_body?.districts_paginated?.data, (item) => {
      out[item.code] = item.district;
    });
    return out;
  }, [districtData]);
  const villageMap = useMemo(() => {
    const out = {};
    _.forEach(villageData?.data_body?.villages_paginated?.data, (item) => {
      out[item.code] = item.village;
    });
    return out;
  }, [villageData]);

  const { isPending, mutate: updateCustomer } = useUpdateCustomer({
    onSuccess: () => {
      message.success('Profil pelanggan diperbarui.');
      onUpdated?.();
      onClose?.();
    },
  });

  useEffect(() => {
    if (!open) return;
    const profile = customer?.profile || {};
    form.setFieldsValue({
      email: customer?.email,
      full_name: customer?.name,
      address_city: profile.address_city,
      mobile_number: customer?.mobile_number,
      branch_id: customer?.branches?.[0]?.id,
      address_detail: profile.address_detail,
      address_village: profile.address_village,
      address_province: profile.address_province,
      address_district: profile.address_district,
      company_name: customer?.customer?.company_name,
      address_postal_code: profile.address_postal_code,
      address_city_id: asCode(profile.address_city_id),
      address_village_id: asCode(profile.address_village_id),
      address_province_id: asCode(profile.address_province_id),
      address_district_id: asCode(profile.address_district_id),
    });
  }, [open, customer, form]);

  const onSubmit = (values) => {
    if (!customer?.id) return;
    // Resolve the location names from the selected ids (the loaded lists),
    // falling back to whatever name is already on the form.
    const nameOf = (map, code, fallback) => map[code] || fallback || null;
    const body = {
      email: values.email,
      full_name: values.full_name,
      branch_id: values.branch_id,
      company_name: values.company_name,
      mobile_number: values.mobile_number,
      address_detail: values.address_detail,
      address_city_id: values.address_city_id,
      address_village_id: values.address_village_id,
      address_postal_code: values.address_postal_code,
      address_province_id: values.address_province_id,
      address_district_id: values.address_district_id,
      address_city: nameOf(regencyMap, values.address_city_id, values.address_city),
      address_village: nameOf(
        villageMap,
        values.address_village_id,
        values.address_village
      ),
      address_province: nameOf(
        provinceMap,
        values.address_province_id,
        values.address_province
      ),
      address_district: nameOf(
        districtMap,
        values.address_district_id,
        values.address_district
      ),
    };
    updateCustomer({ id: customer.id, body });
  };

  return (
    <Modal
      open={open}
      width={760}
      okText="Simpan"
      onCancel={onClose}
      cancelText="Batal"
      maskClosable={false}
      confirmLoading={isPending}
      onOk={() => form.submit()}
      title="Edit Profil Pelanggan"
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <h4 className="text-primary">Data Customer</h4>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="full_name"
              label="Nama Lengkap"
              rules={FORM_RULES.REQUIRED}
            >
              <Input placeholder="Masukan nama lengkap" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="company_name"
              label="Nama Perusahaan"
              rules={FORM_RULES.REQUIRED}
            >
              <Input placeholder="Masukan nama perusahaan" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
            >
              <Input placeholder="Masukan email" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              rules={[
                ...FORM_RULES.REQUIRED,
                {
                  pattern: /^(\+62|62|0)8[1-9][0-9]{5,11}$/,
                  message: 'Nomor WhatsApp tidak valid (contoh: 0812xxxxxxxx)',
                },
              ]}
              name="mobile_number"
              label="Nomor WhatsApp"
            >
              <Input placeholder="Masukan nomor WhatsApp" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Cabang"
              name="branch_id"
              rules={FORM_RULES.REQUIRED}
            >
              <SelectBranch />
            </Form.Item>
          </Col>
        </Row>

        <h4 className="text-primary">Data Lokasi</h4>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Provinsi"
              name="address_province_id"
              rules={FORM_RULES.REQUIRED}
            >
              <SelectProvince
                onChange={(_value, opt) => {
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
          <Col xs={24} sm={12}>
            <Form.Item
              name="address_city_id"
              label="Kota / Kabupaten"
              rules={FORM_RULES.REQUIRED}
            >
              <SelectRegency
                onChange={(_value, opt) => {
                  form.setFieldValue('address_city', opt?.label);
                  form.resetFields([
                    'address_district_id',
                    'address_village_id',
                    'address_district',
                    'address_village',
                  ]);
                }}
                provinceCode={provinceId}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Kecamatan"
              name="address_district_id"
              rules={FORM_RULES.REQUIRED}
            >
              <SelectDistrict
                onChange={(_value, opt) => {
                  form.setFieldValue('address_district', opt?.label);
                  form.resetFields(['address_village_id', 'address_village']);
                }}
                regencyCode={cityId}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Kelurahan"
              name="address_village_id"
              rules={FORM_RULES.REQUIRED}
            >
              <SelectVillage
                onChange={(_value, opt) =>
                  form.setFieldsValue({
                    address_village: opt?.label,
                    address_postal_code: opt?.data?.postalCode,
                  })
                }
                districtCode={districtId}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Kode Pos"
              name="address_postal_code"
              rules={FORM_RULES.REQUIRED}
            >
              <Input placeholder="Masukan kode pos" />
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
      </Form>
    </Modal>
  );
};

export default EditProfileModal;
