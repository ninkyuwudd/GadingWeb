import service from 'auth/FetchInterceptor';
import { useMutation } from '@tanstack/react-query';

export const useUploadImage = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['upload-image'],
    mutationFn: ({ body }) => service.post('/api/v1/image/upload', body),
  });
