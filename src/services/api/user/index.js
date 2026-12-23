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

// --- QR flow: customer pre-registration, activation code, machine labels ---
export const usePreRegisterCustomer = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['pre-register-customer'],
    mutationFn: ({ body }) =>
      service.post('/api/v1/admin/customer/pre-register', body),
  });

export const useCustomerActivation = (id) =>
  useQuery({
    enabled: !!id,
    queryKey: ['customer-activation', id],
    queryFn: () => service.get(`/api/v1/admin/customer/${id}/activation`),
  });

export const regenerateActivation = (id) =>
  service.post(`/api/v1/admin/customer/${id}/activation`);

export const getMachineLabels = (params) =>
  service.get('/api/v1/admin/machine-labels', { params });

// Edit an existing customer's profile (name, company, contact, branch, address).
// Machines are managed by their own endpoints below, so this does not touch them.
export const useUpdateCustomer = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-customer'],
    mutationFn: ({ id, body }) =>
      service.put(`/api/v1/admin/customer/${id}`, body),
  });

// Add / edit / remove a machine from the customer detail page. Removing is a
// soft delete on the backend so service history keeps working.
export const useAddCustomerMachine = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-customer-machine'],
    mutationFn: ({ id, body }) =>
      service.post(`/api/v1/admin/customer/${id}/machine`, body),
  });

export const useEditCustomerMachine = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['edit-customer-machine'],
    mutationFn: ({ id, body, machine_id }) =>
      service.put(`/api/v1/admin/customer/${id}/machine/${machine_id}`, body),
  });

export const deleteCustomerMachine = (id, machineId) =>
  service.delete(`/api/v1/admin/customer/${id}/machine/${machineId}`);
