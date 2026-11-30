import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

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
    queryFn: () => service.get('/api/v1/admin/machine', { params }),
  });

export const useGetAllMachine = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-all-machine', params],
    queryFn: () => service.get('/api/v1/admin/master-machine', { params }),
  });

export const useGetFindMachineDetail = ({ machine_id } = {}) =>
  useQuery({
    enabled: !!machine_id,
    queryKey: ['get-find-machine-detail', machine_id],
    queryFn: () => service.get(`/api/v1/admin/master-machine/${machine_id}`),
  });

export const useGetCategoryMachine = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-category', params],
    queryFn: () => service.get('/api/v1/admin/machine-category', { params }),
  });

export const useAddMachine = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-machine'],
    mutationFn: ({ body }) =>
      service.post('/api/v1/admin/master-machine', body),
  });

export const importMachines = (body) =>
  service.post('/api/v1/admin/master-machine/import', body, {
    timeout: 300000,
  });

export const downloadMachineTemplate = () =>
  service.get('/api/v1/admin/master-machine/import-template', {
    responseType: 'blob',
  });

export const useEditMachine = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['edit-machine'],
    mutationFn: ({ body, machine_id }) =>
      service.put(`/api/v1/admin/master-machine/${machine_id}`, body),
  });

export const useAddCategory = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-category'],
    mutationFn: ({ body }) =>
      service.post('/api/v1/admin/machine-category', body),
  });

export const useEditCategory = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['edit-category'],
    mutationFn: ({ body, category_id }) =>
      service.put(`/api/v1/admin/machine-category/${category_id}`, body),
  });
