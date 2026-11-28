import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useGetDashboardAnalytic = ({ params } = {}) =>
  useQuery({
    queryKey: ['get-dashboard-analytic', params],
    queryFn: () => service.get('/api/v1/admin/dashboard', { params }),
  });
