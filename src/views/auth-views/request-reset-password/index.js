import React from 'react';
import { useNavigate } from 'react-router-dom';

import { message } from 'antd';
import { Col, Row, Form, Input, Button } from 'antd';
import { AUTH_PREFIX_PATH } from 'configs/AppConfig';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useRequestResetPassword } from 'services/api/auth';

const RequestResetPassword = () => {
  const navigation = useNavigate();
  const [form] = Form.useForm();
  const email = Form.useWatch('email', form);
  const { isPending, mutate: requestReset } = useRequestResetPassword({
    onSuccess: () => {
      message.success('Request Reset Password Berhasil!');
      navigation(`${AUTH_PREFIX_PATH}/reset-password/${email}`);
    },
  });
  const onFinish = async () => {
    const reqBody = await form.validateFields();
    requestReset({ body: { otp_type: 'EMAIL', account: reqBody.email } });
  };
  return (
    <div className="h-100">
      <div className="container d-flex flex-column justify-content-center h-100">
        <Row justify="center">
          <Col sm={20} md={16} lg={12} xl={10} span={24}>
            <div>
              <div className="text-center px-lg-5">
                <img
                  alt=""
                  width={250}
                  className="mb-3"
                  src="/img/vectors/logo-gading.svg"
                />
                <h2 className="font-weight-bold">Lupa Password</h2>
                <p>
                  Silakan masukkan email anda untuk melakukan reset ulang
                  password.
                </p>
              </div>
              <Row justify="center">
                <Col md={22} span={24}>
                  <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item
                      name="email"
                      label="Email"
                      rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.EMAIL]}
                    >
                      <Input placeholder="example@example.com" />
                    </Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isPending}
                      block
                    >
                      Lanjutkan
                    </Button>
                  </Form>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default RequestResetPassword;
