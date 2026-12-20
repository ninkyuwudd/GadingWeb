import service from 'auth/FetchInterceptor';
import { useQuery, useMutation } from '@tanstack/react-query';

const URL = '/api/v1/admin/note-suggestion';

export const useGetNoteSuggestions = () =>
  useQuery({
    queryFn: () => service.get(URL),
    queryKey: ['get-note-suggestions'],
  });

export const useSaveNoteSuggestion = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['save-note-suggestion'],
    mutationFn: ({ id, label }) =>
      id
        ? service.put(`${URL}/${id}`, { label })
        : service.post(URL, { label }),
  });

export const useReorderNoteSuggestions = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['reorder-note-suggestions'],
    mutationFn: ({ ids }) => service.put(`${URL}/reorder`, { ids }),
  });

export const useDeleteNoteSuggestion = ({ onError, onSuccess } = {}) =>
  useMutation({
    onError,
    onSuccess,
    mutationKey: ['delete-note-suggestion'],
    mutationFn: ({ id }) => service.delete(`${URL}/${id}`),
  });
