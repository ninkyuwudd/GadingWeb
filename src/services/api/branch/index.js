import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetBranch = ({ params } = {}) =>
  useQuery({
    queryKey: ['get-branch', params],
    queryFn: () => service.get('/api/v1/admin/branch', { params }),
  });

export const useGetBranchDetail = ({ branch_id } = {}) =>
  useQuery({
    enabled: !!branch_id,
    queryKey: ['get-branch-detail', branch_id],
    queryFn: () => service.get(`/api/v1/admin/branch/${branch_id}`),
  });

export const useAddBranch = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['add-branch'],
    mutationFn: ({ body }) => service.post('/api/v1/admin/branch', body),
  });

export const useUpdateBranch = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['update-branch'],
    mutationFn: ({ body, branch_id }) =>
      service.put(`/api/v1/admin/branch/${branch_id}`, body),
  });
