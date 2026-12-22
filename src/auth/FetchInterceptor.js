import axios from 'axios';
import { message } from 'antd';
import { API_BASE_URL } from 'configs/AppConfig';
import { onLogout } from 'store/slices/authSlice';
import { AUTH_TOKEN } from 'constants/AuthConstant';

import store from '../store';

const service = axios.create({
  timeout: 60000,
  baseURL: API_BASE_URL,
});

const TOKEN_PAYLOAD_KEY = 'authorization';

service.interceptors.request.use(
  (config) => {
    const jwtToken = localStorage.getItem(AUTH_TOKEN) || null;

    if (jwtToken) {
      config.headers[TOKEN_PAYLOAD_KEY] = `bearer ${jwtToken}`;
    }

    return config;
  },
  (error) => {
    Promise.reject(error);
  }
);

// API respone interceptor
service.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.data_header?.message;
    let errorMessage;

    if (!error.response) {
      // Tidak ada jawaban dari server = benar-benar jaringan/internet.
      errorMessage = 'Sedang Offline / Internet Putus';
    } else if (status === 401) {
      errorMessage = 'Unauthorized';
      store.dispatch(onLogout());
    } else if (status === 404) {
      errorMessage = serverMessage || 'Data tidak ditemukan.';
    } else if (status === 508) {
      errorMessage = 'Time Out';
    } else if (status >= 500) {
      // Error dari server, bukan internet: tampilkan alasannya bila ada.
      errorMessage =
        serverMessage ||
        'Terjadi kesalahan di server. Coba lagi atau hubungi admin.';
    } else {
      errorMessage = serverMessage || 'Permintaan gagal. Coba lagi.';
    }

    if (errorMessage) {
      message.error(errorMessage);
    }

    return Promise.reject(error);
  }
);

export default service;
