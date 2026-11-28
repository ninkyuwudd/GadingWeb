import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

export const useGetInbox = ({ params } = {}) =>
  useQuery({
    refetchInterval: 30000,
    queryKey: ['get-inbox', params],
    queryFn: () => service.get(`/api/v1/inbox`, { params }),
  });

export const useGetInboxCount = () =>
  useQuery({
    refetchInterval: 30000,
    queryKey: ['get-inbox-count'],
    queryFn: () => service.get(`/api/v1/inbox/count`),
  });

export const useReadSingleMessage = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['read-single-message'],
    mutationFn: ({ messageId }) =>
      service.post(`/api/v1/inbox/read/${messageId}`),
  });

export const useReadAllMessage = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['read-all-message'],
    mutationFn: () => service.post(`/api/v1/inbox/read-all`),
  });
