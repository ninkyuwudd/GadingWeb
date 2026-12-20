import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useTechnicianStatus = (params) =>
  useQuery({
    refetchInterval: 30000,
    queryKey: ['technician-status', params],
    queryFn: () => service.get('/api/v1/admin/technician-status', { params }),
  });

export const useTechnicianProfile = (id, params) =>
  useQuery({
    enabled: !!id,
    queryKey: ['technician-profile', id, params],
    queryFn: () =>
      service.get(`/api/v1/admin/technician/${id}/profile`, { params }),
  });
