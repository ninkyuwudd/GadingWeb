import React from 'react';

import { APP_PREFIX_PATH, AUTH_PREFIX_PATH } from 'configs/AppConfig';

export const publicRoutes = [
  {
    key: 'login',
    path: `${AUTH_PREFIX_PATH}/login`,
    component: React.lazy(() => import('views/auth-views/login')),
  },
  {
    key: 'request-reset-password',
    path: `${AUTH_PREFIX_PATH}/request-reset-password`,
    component: React.lazy(
      () => import('views/auth-views/request-reset-password')
    ),
  },
  {
    key: 'reset-password',
    path: `${AUTH_PREFIX_PATH}/reset-password/:email`,
    component: React.lazy(() => import('views/auth-views/reset-password')),
  },
];

// Bisa dibuka siapa saja, baik sudah login maupun belum
export const openRoutes = [
  {
    key: 'download',
    path: '/download',
    component: React.lazy(() => import('views/public-views/download')),
  },
  {
    key: 'label',
    path: '/label/:id',
    component: React.lazy(() => import('views/public-views/label')),
  },
  {
    key: 'labels',
    path: '/labels',
    component: React.lazy(() => import('views/public-views/labels')),
  },
];

export const protectedRoutes = [
  {
    key: 'reports-journey',
    meta: { showAccess: true },
    path: `${APP_PREFIX_PATH}/reports/journey`,
    component: React.lazy(() => import('views/app-views/reports/journey')),
  },
  {
    key: 'technician-profile',
    meta: { showAccess: true },
    path: `${APP_PREFIX_PATH}/technician-profile/:id`,
    component: React.lazy(() => import('views/app-views/technician-profile')),
  },
  {
    key: 'reports',
    meta: { showAccess: true },
    path: `${APP_PREFIX_PATH}/reports/:section`,
    component: React.lazy(() => import('views/app-views/reports')),
  },
  {
    key: 'dashboard',
    path: `${APP_PREFIX_PATH}/dashboard`,
    meta: {
      showAccess: true,
    },
    component: React.lazy(() => import('views/app-views/dashboard')),
  },
  {
    key: 'accessSetting',
    path: `${APP_PREFIX_PATH}/system/access-setting`,
    component: React.lazy(
      () => import('views/app-views/system/access-setting')
    ),
  },
  {
    key: 'userSetting',
    path: `${APP_PREFIX_PATH}/system/user-setting`,
    component: React.lazy(() => import('views/app-views/system/user-setting')),
  },
  {
    key: 'bannerSetting',
    path: `${APP_PREFIX_PATH}/system/banner-setting`,
    component: React.lazy(
      () => import('views/app-views/system/banner-setting')
    ),
  },
  {
    key: 'noteSuggestionSetting',
    path: `${APP_PREFIX_PATH}/system/note-suggestion`,
    component: React.lazy(
      () => import('views/app-views/system/note-suggestion')
    ),
  },
  {
    key: 'adminCs',
    path: `${APP_PREFIX_PATH}/admin-cs`,
    component: React.lazy(() => import('views/app-views/admin-cs')),
  },
  {
    key: 'adminCs-booking-add',
    path: `${APP_PREFIX_PATH}/admin-cs/booking/add`,
    component: React.lazy(() => import('views/app-views/admin-cs/booking/add')),
  },
  {
    key: 'adminCs-booking-view',
    path: `${APP_PREFIX_PATH}/admin-cs/booking/:id`,
    component: React.lazy(
      () => import('views/app-views/admin-cs/booking/view')
    ),
  },
  {
    key: 'adminCs-booking-edit',
    path: `${APP_PREFIX_PATH}/admin-cs/booking/:id/edit`,
    component: React.lazy(
      () => import('views/app-views/admin-cs/booking/edit')
    ),
  },
  {
    key: 'headTechnician',
    path: `${APP_PREFIX_PATH}/head-technician`,
    component: React.lazy(() => import('views/app-views/head-technician')),
  },
  {
    key: 'headTechnician-booking-view',
    path: `${APP_PREFIX_PATH}/head-technician/booking/:id`,
    component: React.lazy(
      () => import('views/app-views/head-technician/booking/view')
    ),
  },
  {
    key: 'technician',
    path: `${APP_PREFIX_PATH}/technician`,
    component: React.lazy(() => import('views/app-views/technician')),
  },
  {
    key: 'technician-booking-view',
    path: `${APP_PREFIX_PATH}/technician/booking/:id`,
    component: React.lazy(
      () => import('views/app-views/technician/booking/view')
    ),
  },
  {
    key: 'customer',
    path: `${APP_PREFIX_PATH}/customer`,
    component: React.lazy(() => import('views/app-views/customer')),
  },
  {
    key: 'customer-add',
    path: `${APP_PREFIX_PATH}/customer/add`,
    component: React.lazy(() => import('views/app-views/customer/view/add')),
  },
  {
    key: 'machine',
    path: `${APP_PREFIX_PATH}/machine`,
    component: React.lazy(() => import('views/app-views/machine')),
  },
  {
    key: 'customer-view',
    path: `${APP_PREFIX_PATH}/customer/:id`,
    component: React.lazy(() => import('views/app-views/customer/view')),
  },
  {
    key: 'profile',
    path: `${APP_PREFIX_PATH}/profile`,
    meta: {
      showAccess: true,
    },
    component: React.lazy(() => import('views/app-views/profile')),
  },
  {
    key: 'notification',
    meta: {
      showAccess: true,
    },
    path: `${APP_PREFIX_PATH}/notification`,
    component: React.lazy(() => import('views/app-views/notification')),
  },
];
