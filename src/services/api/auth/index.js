import fetch from 'auth/FetchInterceptor';
import { useMutation } from '@tanstack/react-query';

const AuthService = {};

export const useLogin = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['login'],
    mutationFn: ({ data }) => fetch.post('/api/v1/auth/login', data),
  });

export default AuthService;
