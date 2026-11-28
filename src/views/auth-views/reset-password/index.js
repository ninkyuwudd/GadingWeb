import React from 'react';
import { useParams } from 'react-router-dom';

import { Col, Row, Form, Input, Button } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';

import ModalOtpTransaction from './components/ModalOtp';

const ResetPassword = () => {
  const { email } = useParams();
  const { open, onOpen, onClose } = useDisclosure();
  const [form] = Form.useForm();
  const password = Form.useWatch('password', form);
  const passwordConfirmation = Form.useWatch('passwordConfirmation', form);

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
                <h2 className="font-weight-bold">Reset Password</h2>
                <p>Silakan masukkan password baru anda</p>
              </div>
              <Row justify="center">
                <Col md={22} span={24}>
                  <Form form={form} layout="vertical" onFinish={onOpen}>
                    <Form.Item
                      name="password"
                      label="Password Baru"
                      rules={[...FORM_RULES.REQUIRED, ...FORM_RULES.PASSWORD]}
                    >
                      <Input.Password placeholder="*******" />
                    </Form.Item>
                    <Form.Item
                      rules={[
                        ...FORM_RULES.REQUIRED,
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error('Konfirmasi password tidak sesuai')
                            );
                          },
                        }),
                      ]}
                      name="passwordConfirmation"
                      label="Konfirmasi Password Baru"
                    >
                      <Input.Password placeholder="*******" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block>
                        Ubah Password
                      </Button>
                    </Form.Item>
                  </Form>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </div>

      <ModalOtpTransaction
        open={open}
        email={email}
        onClose={onClose}
        password={password}
        passwordConfirmation={passwordConfirmation}
      />
    </div>
  );
};
export default ResetPassword;
