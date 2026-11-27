import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import i18n from 'lang';
import { useLogin } from 'services/api/auth';
import { BLUE_BASE } from 'constants/ThemeConstant';
import { Row, Col, Form, Input, Button } from 'antd';
import { onLoginSuccess } from 'store/slices/authSlice';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { APP_NAME, AUTH_PREFIX_PATH } from 'configs/AppConfig';

const backgroundStyle = {
  height: '100vh',
  backgroundSize: 'cover',
  backgroundRepeat: 'no-repeat',
};

const initialCredential = {
  password: 'password',
  username: 'admin@gadingmurni.tech',
};

const Login = () => {
  const { t } = i18n;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { mutate, isPending } = useLogin({
    onSuccess: (res) => {
      dispatch(
        onLoginSuccess({
          user: res.data_body.user,
          token: res.data_body.token,
        })
      );
      navigate('/');
    },
  });

  const onLogin = (values) => mutate({ data: values });

  return (
    <div className="h-100">
      <div className="d-flex flex-column justify-content-center">
        <Row justify="center">
          <Col sm={24} md={24} lg={12} xl={12} span={24}>
            <Row align="middle" justify="center" style={backgroundStyle}>
              <Col span={17} className="">
                <div className="px-lg-4">
                  <h1>{t('login.title')}</h1>
                  <p>{t('login.subTitle')}</p>
                </div>
                <Row justify="center">
                  <Col md={22} span={24}>
                    <Form
                      layout="vertical"
                      name="login-form"
                      onFinish={onLogin}
                      initialValues={initialCredential}
                    >
                      <Form.Item
                        name="username"
                        rules={FORM_RULES.REQUIRED}
                        label={t('login.form.username.label')}
                      >
                        <Input
                          placeholder={t('login.form.username.placeholder')}
                          autoFocus
                        />
                      </Form.Item>
                      <Form.Item
                        name="password"
                        rules={FORM_RULES.REQUIRED}
                        label={t('login.form.password.label')}
                      >
                        <Input.Password
                          placeholder={t('login.form.password.placeholder')}
                        />
                      </Form.Item>
                      <Form.Item>
                        <Button
                          type="primary"
                          htmlType="submit"
                          loading={isPending}
                          block
                        >
                          {t('login.form.submitButton.label')}
                        </Button>
                      </Form.Item>
                    </Form>
                    <div className="text-right mb-3">
                      <Link to={`${AUTH_PREFIX_PATH}/request-reset-password`}>
                        {t('login.forgotPassword')}
                      </Link>
                    </div>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Col>
          <Col
            lg={12}
            xl={12}
            span={12}
            className="d-none d-lg-block"
            style={{ backgroundColor: BLUE_BASE }}
          >
            <Row justify="end">
              <img
                alt=""
                className="img-fluid p-3"
                src="/img/logo-pm-white.png"
              />
            </Row>
            <div className="text-center py-5">
              <img
                alt=""
                className="img-fluid mb-4"
                src="/img/vectors/login.svg"
              />
              <h1 className="text-white mb-0">
                <b>{t('login.welcome.title', { appName: APP_NAME })}</b>
              </h1>
              <Row justify="center">
                <Col span={16}>
                  <h4 className="text-white">{t('login.welcome.subTitle')}</h4>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Login;
