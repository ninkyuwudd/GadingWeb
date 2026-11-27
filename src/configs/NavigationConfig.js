import { APP_PREFIX_PATH } from 'configs/AppConfig';
import {
  ToolOutlined,
  ControlOutlined,
  SettingOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons';

const navTree = [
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
];

const navigationConfig = [...navTree];

export default navigationConfig;
