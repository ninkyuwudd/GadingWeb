import fetch from 'auth/FetchInterceptor';
import { useMutation } from '@tanstack/react-query';
import { requestForToken } from 'configs/FirebaseNotification';

const AuthService = {};

export const useLogin = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['login'],
    mutationFn: async ({ data }) =>
      fetch.post('/api/v1/auth/login', {
        ...data,
        platform: 'WEB',
        device_token: await requestForToken(),
      }),
  });

export const useRequestResetPassword = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['request-reset-password'],
    mutationFn: ({ body }) => fetch.post('/api/v1/auth/forgot-password', body),
  });

export const useResetPassword = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['reset-password'],
    mutationFn: ({ body }) => fetch.post('/api/v1/auth/reset-password', body),
  });

export const useChangePassword = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['change-password'],
    mutationFn: ({ body }) => fetch.post('/api/v1/auth/change-password', body),
  });

export default AuthService;
