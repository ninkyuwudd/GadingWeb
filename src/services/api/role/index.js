import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetRole = ({ params } = {}) =>
  useQuery({
    queryKey: ['get-role', params],
    queryFn: () => service.get('/api/v1/admin/role', { params }),
  });

export const useGetRoleDetail = ({ role_id } = {}) =>
  useQuery({
    enabled: !!role_id,
    queryKey: ['get-role-detail', role_id],
    queryFn: () => service.get(`/api/v1/admin/role/${role_id}`),
  });

export const useAddRole = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-role'],
    mutationFn: ({ body }) => service.post('/api/v1/admin/role', body),
  });

export const useUpdateRole = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-role'],
    mutationFn: ({ body, role_id }) =>
      service.put(`/api/v1/admin/role/${role_id}`, body),
  });
