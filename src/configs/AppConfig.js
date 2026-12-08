import {
  DIR_LTR,
  NAV_TYPE_SIDE,
  SIDE_NAV_LIGHT,
} from 'constants/ThemeConstant';

export const APP_NAME = 'Gading Murni';
// eslint-disable-next-line no-undef
export const API_BASE_URL = process.env.REACT_APP_API_URL;
// eslint-disable-next-line no-undef
export const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
// File APK aplikasi pelanggan, diletakkan di public/downloads dan diunduh langsung.
export const ANDROID_APK_FILE = '/downloads/gading-murni.apk';
// Link publik TestFlight untuk iPhone (App Store Connect > TestFlight >
// External Testing > Public Link), mis. 'https://testflight.apple.com/join/XXXXXXXX'.
// Kosong = tombol iPhone tampil "Segera hadir". Setelah rilis, ganti dengan link App Store.
export const IOS_TESTFLIGHT_URL = '';
export const APP_PREFIX_PATH = '/app';
export const AUTH_PREFIX_PATH = '/auth';
export const REDIRECT_URL_KEY = 'redirect';
export const AUTHENTICATED_ENTRY = `${APP_PREFIX_PATH}/dashboard`;
export const UNAUTHENTICATED_ENTRY = '/login';

export const THEME_CONFIG = {
  locale: 'id',
  mobileNav: false,
  headerNavColor: '',
  direction: DIR_LTR,
  blankLayout: false,
  navCollapsed: false,
  currentTheme: 'light',
  navType: NAV_TYPE_SIDE,
  topNavColor: '#3e82f7',
  sideNavTheme: SIDE_NAV_LIGHT,
};
