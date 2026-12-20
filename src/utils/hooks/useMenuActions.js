import { useSelector } from 'react-redux';

const ALL_ACTIONS = ['VIEW', 'ADD', 'EDIT', 'DELETE'];

/**
 * Actions the signed-in user may do on a menu, as set in Pengaturan Akses.
 * Super Admin may do everything.
 */
export const useMenuActions = (menuKey) => {
  const user = useSelector((state) => state?.auth?.user);
  if (user?.type === 'SUPER_ADMIN') return ALL_ACTIONS;
  const accessMenus = (user?.roles?.[0] || user?.role)?.access_menus || [];
  return accessMenus.find((menu) => menu.name === menuKey)?.actions || [];
};

export const useCanDelete = (menuKey) =>
  useMenuActions(menuKey).includes('DELETE');
