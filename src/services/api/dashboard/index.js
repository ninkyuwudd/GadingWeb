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

export const useOrderJourney = (params) =>
  useQuery({
    queryKey: ['order-journey', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/order-journey', { params }),
  });

export const exportOrderJourney = (params) =>
  service.get('/api/v1/admin/order-journey/export', {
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

export const useQualityWorkflows = (params) =>
  useQuery({
    queryKey: ['quality-workflows', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/quality-workflows', { params }),
  });
export const createQualityComplaint = (body) =>
  service.post('/api/v1/admin/quality-workflows/complaints', body);
export const updateQualityComplaint = (id, body) =>
  service.put(`/api/v1/admin/quality-workflows/complaints/${id}`, body);
export const createWarrantyClaim = (body) =>
  service.post('/api/v1/admin/quality-workflows/claims', body);
export const updateWarrantyPolicy = (body) =>
  service.put('/api/v1/admin/quality-workflows/warranty-policy', body);
export const decideWarrantyClaim = (id, body) =>
  service.put(`/api/v1/admin/quality-workflows/claims/${id}`, body);
export const getQualityHistory = (type, id) =>
  service.get(`/api/v1/admin/quality-workflows/${type}/${id}/history`);
export const exportQualityWorkflows = (params) =>
  service.get('/api/v1/admin/quality-workflows/export', {
    params,
    responseType: 'blob',
  });

export const useSlaBilling = (params) =>
  useQuery({
    queryKey: ['sla-billing', params],
    enabled: !!params.date_from && !!params.date_to,
    queryFn: () => service.get('/api/v1/admin/sla-billing', { params }),
  });
export const saveSlaPolicy = (body) =>
  service.post('/api/v1/admin/sla-billing/policies', body);
export const addSlaHoliday = (body) =>
  service.post('/api/v1/admin/sla-billing/holidays', body);
export const removeSlaHoliday = (id) =>
  service.delete(`/api/v1/admin/sla-billing/holidays/${id}`);
export const issueServiceInvoice = (body) =>
  service.post('/api/v1/admin/sla-billing/invoices', body);
export const recordServicePayment = (id, body) =>
  service.post(`/api/v1/admin/sla-billing/invoices/${id}/payments`, body);
export const voidBillingEntry = (type, id, body) =>
  service.post(`/api/v1/admin/sla-billing/${type}/${id}/void`, body);
export const exportSlaBilling = (params) =>
  service.get('/api/v1/admin/sla-billing/export', {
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
