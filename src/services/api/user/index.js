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

export const useCustomerOverview = (userId, page = 1) =>
  useQuery({
    enabled: !!userId,
    queryKey: ['customer-overview', userId, page],
    queryFn: () =>
      service.get(`/api/v1/admin/customer/${userId}/overview`, {
        params: { page, size: 10 },
      }),
  });

export const exportCustomerProfile = (userId) =>
  service.get(`/api/v1/admin/customer/${userId}/export-profile`, {
    responseType: 'blob',
  });

export const exportCustomerMaster = (params) =>
  service.get('/api/v1/admin/customer/export-master', {
    params,
    responseType: 'blob',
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

export const importUsers = (body) =>
  service.post('/api/v1/admin/user/import', body, {
    timeout: 300000,
  });

export const downloadUserTemplate = () =>
  service.get('/api/v1/admin/user/import-template', {
    responseType: 'blob',
  });
