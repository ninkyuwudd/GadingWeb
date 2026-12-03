import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetBanners = () =>
  useQuery({
    queryKey: ['get-banners'],
    queryFn: () => service.get('/api/v1/admin/banner'),
  });

export const useAddBanner = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-banner'],
    mutationFn: ({ body }) => service.post('/api/v1/admin/banner', body),
  });

export const useUpdateBanner = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-banner'],
    mutationFn: ({ id, body }) =>
      service.put(`/api/v1/admin/banner/${id}`, body),
  });

export const useDeleteBanner = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['delete-banner'],
    mutationFn: ({ id }) => service.delete(`/api/v1/admin/banner/${id}`),
  });
