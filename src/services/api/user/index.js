import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetUser = ({ params } = {}) =>
  useQuery({
    queryKey: ['get-user', params],
    queryFn: () => service.get('/api/v1/admin/user', { params }),
  });

export const useGetUserDetail = ({ user_id } = {}) =>
  useQuery({
    enabled: !!user_id,
    queryKey: ['get-user-detail', user_id],
    queryFn: () => service.get(`/api/v1/admin/user/${user_id}`),
  });

export const useSearchUser = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['search-user', params],
    queryFn: () => service.get('/api/v1/admin/user/search', { params }),
  });

export const useUpdateUser = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-user'],
    mutationFn: ({ body, user_id }) =>
      service.put(`/api/v1/admin/user/${user_id}`, body),
  });

export const useAddUser = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-user'],
    mutationFn: ({ body }) => service.post(`/api/v1/admin/user`, body),
  });

export const useAddCustomer = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-customer'],
    mutationFn: ({ body }) => service.post(`/api/v1/admin/customer`, body),
  });
