import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useGetDashboardAnalytic = ({ params } = {}) =>
  useQuery({
    queryKey: ['get-dashboard-analytic', params],
    queryFn: () => service.get('/api/v1/admin/dashboard', { params }),
  });

export const usePerformanceReport = (params) =>
  useQuery({
    queryKey: ['performance-report', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/performance', { params }),
  });

export const exportPerformanceReport = (params) =>
  service.get('/api/v1/admin/performance/export', {
    params,
    responseType: 'blob',
  });

export const useAdvancedReport = (params) =>
  useQuery({
    queryKey: ['advanced-report', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/advanced-analysis', { params }),
  });

export const exportAdvancedReport = (params) =>
  service.get('/api/v1/admin/advanced-analysis/export', {
    params,
    responseType: 'blob',
  });
