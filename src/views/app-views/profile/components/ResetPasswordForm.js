import React from 'react';

import { message } from 'antd';
import { Col, Row, Form, Input, Button } from 'antd';
import { useChangePassword } from 'services/api/auth';
import { FORM_RULES } from 'constants/FormRulesConstant';

const ResetPasswordForm = () => {
  const [form] = Form.useForm();

  const { isPending, mutate: changePassword } = useChangePassword({
    onSuccess: () => {
      message.success('Ubah password berhasil!');
    },
  });

  const onFinish = (reqbody) => {
    changePassword({
      body: {
        old_password: reqbody?.old_password,
        new_password: reqbody?.new_password,
        confirm_password: reqbody?.confirm_password,
      },
    });
  };

  return (
    <div>
      <h4>Ubah Kata Sandi</h4>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={16} style={{ alignItems: 'center' }}>
          <Col xl={8} xxl={6} md={12} span={24}>
            <Form.Item
              name="old_password"
              label="Kata Sandi Sebelumnya"
              rules={[...FORM_RULES.REQUIRED]}
            >
              <Input.Password placeholder="Masukan Password Lama" />
            </Form.Item>
          </Col>
          <Col xl={8} xxl={6} md={12} span={24}>
            <Form.Item
              name="new_password"
              label="Kata Sandi Baru"
              rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.PASSWORD]}
            >
              <Input.Password placeholder="Masukan Password Baru" />
            </Form.Item>
          </Col>
          <Col xl={8} xxl={6} md={12} span={24}>
            <Form.Item
              rules={[
                ...FORM_RULES.REQUIRED,
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('new_password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error('Konfirmasi password tidak sesuai')
                    );
                  },
                }),
              ]}
              name="confirm_password"
              label="Konfirmasi Kata Sandi Baru"
            >
              <Input.Password placeholder="Masukan Konfirmasi Password" />
            </Form.Item>
          </Col>
          <Col xxl={6} span={24} style={{ textAlignLast: 'end' }}>
            <Button type="primary" htmlType="submit" loading={isPending}>
              Simpan
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};
export default ResetPasswordForm;
