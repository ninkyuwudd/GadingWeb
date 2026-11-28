import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useSearchCity = ({ params } = {}) =>
  useQuery({
    queryKey: ['search-city', params],
    queryFn: () => service.get('/api/v1/master/city', { params }),
  });
