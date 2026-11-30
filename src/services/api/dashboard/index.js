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

export const useOperationsReport = (params) =>
  useQuery({
    queryKey: ['operations-report', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/operations-report', { params }),
  });

export const saveIssueClassification = (id, body) =>
  service.put(`/api/v1/admin/operations-report/classification/${id}`, body);

export const exportOperationsReport = (params) =>
  service.get('/api/v1/admin/operations-report/export', {
    params,
    responseType: 'blob',
  });
