import { APP_PREFIX_PATH } from 'configs/AppConfig';
import {
  ToolOutlined,
  ControlOutlined,
  SettingOutlined,
  BoxPlotOutlined,
  BarChartOutlined,
  ContactsOutlined,
  DashboardOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons';

const navTree = [
  {
    submenu: [],
    key: 'dashboard',
    breadcrumb: false,
    alwaysVisible: true,
    icon: DashboardOutlined,
    title: 'pages.dashboard',
    path: `${APP_PREFIX_PATH}/dashboard`,
  },
  {
    key: 'reports',
    breadcrumb: false,
    title: 'pages.reports',
    icon: BarChartOutlined,
    submenu: [
      ['activity', 'reportActivity'],
      ['branches', 'reportBranches'],
      ['technicians', 'reportTechnicians'],
      ['visits', 'reportVisits'],
      ['machines', 'reportMachines'],
      ['customers', 'reportCustomers'],
      ['issues', 'reportIssues'],
      ['satisfaction', 'reportSatisfaction'],
      ['repeat', 'reportRepeat'],
      ['sla', 'reportSla'],
      ['billing', 'reportBilling'],
      ['system', 'reportSystem'],
    ]
      .map(([key, title]) => ({
        submenu: [],
        breadcrumb: false,
        superAdminOnly: true,
        key: `reports-${key}`,
        title: `pages.${title}`,
        path: `${APP_PREFIX_PATH}/reports/${key}`,
      }))
      .concat([
        {
          submenu: [],
          breadcrumb: false,
          key: 'reports-journey',
          title: 'pages.reportJourney',
          userTypes: ['ADMIN', 'SUPER_ADMIN'],
          path: `${APP_PREFIX_PATH}/reports/journey`,
        },
      ]),
  },
  {
    key: 'system',
    breadcrumb: false,
    title: 'pages.system',
    icon: SettingOutlined,
    path: `${APP_PREFIX_PATH}/system`,
    submenu: [
      {
        submenu: [],
        breadcrumb: false,
        key: 'accessSetting',
        title: 'pages.accessSetting',
        path: `${APP_PREFIX_PATH}/system/access-setting`,
      },
      {
        submenu: [],
        breadcrumb: false,
        key: 'userSetting',
        title: 'pages.userSetting',
        path: `${APP_PREFIX_PATH}/system/user-setting`,
      },
      {
        submenu: [],
        breadcrumb: false,
        key: 'bannerSetting',
        title: 'pages.bannerSetting',
        path: `${APP_PREFIX_PATH}/system/banner-setting`,
      },
      {
        submenu: [],
        breadcrumb: false,
        key: 'noteSuggestionSetting',
        userTypes: ['ADMIN', 'SUPER_ADMIN'],
        title: 'pages.noteSuggestionSetting',
        path: `${APP_PREFIX_PATH}/system/note-suggestion`,
      },
    ],
  },
  {
    submenu: [],
    key: 'adminCs',
    breadcrumb: false,
    title: 'pages.adminCs',
    icon: CustomerServiceOutlined,
    path: `${APP_PREFIX_PATH}/admin-cs`,
  },
  {
    submenu: [],
    breadcrumb: false,
    key: 'headTechnician',
    icon: ControlOutlined,
    title: 'pages.headTechnician',
    path: `${APP_PREFIX_PATH}/head-technician`,
  },
  {
    submenu: [],
    breadcrumb: false,
    key: 'technician',
    icon: ToolOutlined,
    title: 'pages.technician',
    path: `${APP_PREFIX_PATH}/technician`,
  },
  {
    submenu: [],
    key: 'customer',
    breadcrumb: false,
    icon: ContactsOutlined,
    title: 'pages.customer',
    path: `${APP_PREFIX_PATH}/customer`,
  },
  {
    submenu: [],
    key: 'machine',
    breadcrumb: false,
    icon: BoxPlotOutlined,
    title: 'pages.machine',
    path: `${APP_PREFIX_PATH}/machine`,
  },
];

const navigationConfig = [...navTree];

export default navigationConfig;
