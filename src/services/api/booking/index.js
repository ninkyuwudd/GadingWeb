import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetBooking = ({ params } = {}) =>
  useQuery({
    refetchInterval: 60000,
    queryKey: ['get-booking', params],
    queryFn: () => service.get('/api/v1/admin/service', { params }),
  });

export const exportBooking = (params) =>
  service.get('/api/v1/admin/service/export', { params, responseType: 'blob' });

export const exportServiceActivity = (params) =>
  service.get('/api/v1/admin/service/export-activity', {
    params,
    responseType: 'blob',
  });

export const useGetBookingDetail = ({ service_id } = {}) =>
  useQuery({
    queryKey: ['get-booking-detail', service_id],
    queryFn: () => service.get(`/api/v1/admin/service/${service_id}`),
  });

export const useAcceptBooking = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['accept-booking'],
    mutationFn: ({ note, branch_id, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/accepted`, {
        note,
        branch_id,
      }),
  });

export const transferServiceBranch = (service_id, body) =>
  service.put(`/api/v1/admin/service/${service_id}/branch`, body);

export const useRejectBooking = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['reject-booking'],
    mutationFn: ({ body, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/reject`, body),
  });

export const useAddBooking = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-booking'],
    mutationFn: ({ body }) => service.post('/api/v1/admin/service', body),
  });

export const useUpdateBooking = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-booking'],
    mutationFn: ({ body, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/data`, body),
  });

export const useAddBookingItemList = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-booking-item-list'],
    mutationFn: ({ body, service_id }) =>
      service.post(`/api/v1/admin/service/${service_id}/list`, body),
  });

export const useAssignTechnician = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['assign-technician'],
    mutationFn: ({ body, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/assign`, body),
  });

export const useAddStartServiceByTechnician = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-start-service-by-technician'],
    mutationFn: ({ body, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/processing`, body),
  });

export const useAddWaitingCustomerApproval = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-waiting-customer-approval'],
    mutationFn: ({ body, service_id }) =>
      service.put(`/api/v1/admin/service/${service_id}/waiting-approval`, body),
  });
