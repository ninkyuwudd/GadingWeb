/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';

import dayjs from 'dayjs';
import { message } from 'antd';
import { Form, Input, Modal, Button } from 'antd';
import { AUTH_PREFIX_PATH } from 'configs/AppConfig';
import { useResetPassword, useRequestResetPassword } from 'services/api/auth';

const ModalOtpTransaction = ({
  open,
  email,
  onClose,
  password,
  passwordConfirmation,
}) => {
  const navigation = useNavigate();
  const [formOtp] = Form.useForm();
  const session_storage = `gm_request_otp-${email}`;
  const storedTime = localStorage.getItem(session_storage);
  const [countdownTime, setCountdownTime] = useState(storedTime || null);
  const [remainingTime, setRemainingTime] = useState(0);

  const { isPending, mutate: resetPassword } = useResetPassword({
    onSuccess: () => {
      message.success('Reset Password Berhasil!');
      onClose();
      navigation(`${AUTH_PREFIX_PATH}/login`);
    },
  });

  const inputfocus = (elmnt) => {
    if (elmnt.key === 'Delete' || elmnt.key === 'Backspace') {
      const next = elmnt.target.tabIndex - 2;
      if (next > -1) {
        elmnt.target.form.elements[next].focus();
      }
    } else {
      const next = elmnt.target.tabIndex;
      if (next < 4) {
        elmnt.target.form.elements[next].focus();
      }
    }
  };

  useEffect(() => {
    if (countdownTime) {
      const interval = setInterval(() => {
        const currentTime = dayjs();
        const targetTime = dayjs(countdownTime);

        if (currentTime.isBefore(targetTime)) {
          const diff = targetTime.diff(currentTime);
          setRemainingTime(diff);
        } else {
          clearInterval(interval);
          localStorage.removeItem(session_storage);
          setRemainingTime(0);
          setCountdownTime(null);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [countdownTime, session_storage, setCountdownTime]);

  const handleStartCountdown = () => {
    const newCountdownTime = dayjs().add(30, 'seconds').toISOString();
    localStorage.setItem(session_storage, newCountdownTime);
    setCountdownTime(newCountdownTime);
  };

  useEffect(() => {
    if (open && !countdownTime) handleStartCountdown();
  }, [open]);

  const formatRemainingTime =
    dayjs(remainingTime).minute() + ':' + dayjs(remainingTime).second();

  const { mutate: requestReset, isPending: isPendingRequestReset } =
    useRequestResetPassword({
      onSuccess: () => {
        message.success('Kirim Ulang OTP Berhasil!');
        handleStartCountdown();
      },
    });

  // Allow pasting the whole OTP (e.g. "1234") from the email into any box.
  const onPasteOtp = (e) => {
    const digits = (e.clipboardData?.getData('text') || '')
      .replace(/\D/g, '')
      .slice(0, 4);
    if (digits.length < 2) return;
    e.preventDefault();
    formOtp.setFieldsValue({
      otp1: digits[0] || '',
      otp2: digits[1] || '',
      otp3: digits[2] || '',
      otp4: digits[3] || '',
    });
    const inputs = e.currentTarget.querySelectorAll('input');
    inputs[Math.min(digits.length, 4) - 1]?.focus();
  };

  const onFinish = async () => {
    const reqBody = await formOtp.validateFields();
    const otp = Object.values(reqBody).join().replace(/[,]/g, '');
    resetPassword({
      body: {
        otp: otp,
        account: email,
        otp_type: 'EMAIL',
        new_password: password,
        confirm_password: passwordConfirmation,
      },
    });
  };
  return (
    <>
      <Modal
        footer={
          <Button
            form="formOtp"
            type="primary"
            htmlType="submit"
            loading={isPending}
          >
            Submit OTP
          </Button>
        }
        open={open}
        onCancel={onClose}
        destroyOnClose={false}
      >
        <Form id="formOtp" form={formOtp} onFinish={onFinish}>
          <div style={{ textAlign: 'center' }}>
            <h4>Masukan OTP</h4>
            <p>
              Kode OTP dikirim Ke Email <b>{email}</b>. <br />
              Mohon cek email anda dan masukan kode otp
            </p>
          </div>
          <div
            onPaste={onPasteOtp}
            className="mt-3 d-flex justify-content-center align-center"
          >
            <Form.Item
              rules={[
                {
                  message: '',
                  required: true,
                },
              ]}
              name="otp1"
            >
              <Input
                tabIndex="1"
                maxLength={1}
                placeholder="-"
                className="otp-input mr-3"
                onKeyUp={(e) => inputfocus(e)}
                style={{ width: '40px', textAlign: 'center' }}
              />
            </Form.Item>
            <Form.Item
              rules={[
                {
                  message: '',
                  required: true,
                },
              ]}
              name="otp2"
            >
              <Input
                tabIndex="2"
                maxLength={1}
                placeholder="-"
                className="otp-input mr-3"
                onKeyUp={(e) => inputfocus(e)}
                style={{ width: '40px', textAlign: 'center' }}
              />
            </Form.Item>
            <Form.Item
              rules={[
                {
                  message: '',
                  required: true,
                },
              ]}
              name="otp3"
            >
              <Input
                tabIndex="3"
                maxLength={1}
                placeholder="-"
                className="otp-input mr-3"
                onKeyUp={(e) => inputfocus(e)}
                style={{ width: '40px', textAlign: 'center' }}
              />
            </Form.Item>
            <Form.Item
              rules={[
                {
                  message: '',
                  required: true,
                },
              ]}
              name="otp4"
            >
              <Input
                tabIndex="4"
                maxLength={1}
                placeholder="-"
                className="otp-input mr-3"
                onKeyUp={(e) => inputfocus(e)}
                style={{ width: '40px', textAlign: 'center' }}
              />
            </Form.Item>
          </div>
          {remainingTime ? (
            <p className="text-center mb-3" style={{ fontSize: '12px' }}>
              Kirim ulang dalam waktu <b>{formatRemainingTime}</b>
            </p>
          ) : (
            <div className="text-center mb-3" style={{ fontSize: '12px' }}>
              {isPendingRequestReset ? (
                <a>Mengirim Ulang...</a>
              ) : (
                <a
                  onClick={() =>
                    requestReset({
                      body: { account: email, otp_type: 'EMAIL' },
                    })
                  }
                >
                  Kirim Ulang
                </a>
              )}
            </div>
          )}
        </Form>
      </Modal>
    </>
  );
};
export default ModalOtpTransaction;
