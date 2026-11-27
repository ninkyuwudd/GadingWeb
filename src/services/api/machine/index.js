import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useGetMachineDetail = ({ machine_id } = {}) =>
  useQuery({
    enabled: !!machine_id,
    queryKey: ['get-machine-detail', machine_id],
    queryFn: () => service.get(`/api/v1/machine/${machine_id}`),
  });

export const useSearchMachine = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['search-machine', params],
    queryFn: () => service.get('/api/v1/admin/machine/search', { params }),
  });
