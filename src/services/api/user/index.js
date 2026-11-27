import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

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
