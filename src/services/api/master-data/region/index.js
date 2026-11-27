import service from 'auth/FetchInterceptor';
import { useQuery } from '@tanstack/react-query';

export const useGetProvince = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-province', params],
    queryFn: () => service.get('/api/v1/region/province', { params }),
  });

export const useGetRegency = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-regency', params],
    queryFn: () => service.get('/api/v1/region/regency', { params }),
  });

export const useGetDistrict = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-district', params],
    queryFn: () => service.get('/api/v1/region/district', { params }),
  });

export const useGetVillage = ({ params, enabled } = {}) =>
  useQuery({
    enabled,
    queryKey: ['get-village', params],
    queryFn: () => service.get('/api/v1/region/village', { params }),
  });

export const useGetProvinceDetail = ({ code } = {}) =>
  useQuery({
    enabled: !!code,
    queryKey: ['get-province', code],
    queryFn: () => service.get(`/api/v1/region/province/${code}`),
  });

export const useGetRegencyDetail = ({ code } = {}) =>
  useQuery({
    enabled: !!code,
    queryKey: ['get-regency', code],
    queryFn: () => service.get(`/api/v1/region/regency/${code}`),
  });

export const useGetDistrictDetail = ({ code } = {}) =>
  useQuery({
    enabled: !!code,
    queryKey: ['get-district', code],
    queryFn: () => service.get(`/api/v1/region/district/${code}`),
  });

export const useGetVillageDetail = ({ code } = {}) =>
  useQuery({
    enabled: !!code,
    queryKey: ['get-village', code],
    queryFn: () => service.get(`/api/v1/region/village/${code}`),
  });
