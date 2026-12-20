import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

import _ from 'lodash';
import utils from 'utils';
import { Menu, Grid } from 'antd';
import navigationConfig from 'configs/NavigationConfig';
import { onMobileNavToggle } from 'store/slices/themeSlice';
import { NAV_TYPE_SIDE, SIDE_NAV_LIGHT } from 'constants/ThemeConstant';

import Icon from '../util-components/Icon';
import IntlMessage from '../util-components/IntlMessage';

const { useBreakpoint } = Grid;

const setLocale = (localeKey, isLocaleOn = true) =>
  isLocaleOn ? <IntlMessage id={localeKey} /> : localeKey.toString();

const setDefaultOpen = (key) => {
  let keyList = [];
  let keyString = '';
  if (key) {
    const arr = key.split('-');
    for (let index = 0; index < arr.length; index++) {
      const elm = arr[index];
      index === 0 ? (keyString = elm) : (keyString = `${keyString}-${elm}`);
      keyList.push(keyString);
    }
  }
  return keyList;
};

const MenuItem = ({ icon, path, title }) => {
  const dispatch = useDispatch();

  const isMobile = !utils.getBreakPoint(useBreakpoint()).includes('lg');

  const closeMobileNav = () => {
    if (isMobile) {
      dispatch(onMobileNavToggle(false));
    }
  };

  return (
    <>
      {icon && <Icon type={icon} />}
      <span>{setLocale(title)}</span>
      {path && <Link to={path} onClick={closeMobileNav} />}
    </>
  );
};

const getUserAccessMenu = ({ userType, menuItems, accessMenus }) => {
  const findChildren = (menus) => {
    let children = [];
    _.forEach(menus, (item) => {
      if (item.children) {
        const newChildren = findChildren(item.children);
        if (newChildren.length) {
          children.push({ ...item, children: findChildren(item.children) });
        }
      } else {
        let findMenu = _.find(accessMenus, (x) => x.name === item.key);
        if (
          item.alwaysVisible ||
          item.userTypes?.includes(userType) ||
          (item.superAdminOnly && userType === 'SUPER_ADMIN') ||
          (!item.superAdminOnly && findMenu)
        )
          children.push(item);
      }
    });
    return children;
  };

  const newMenuItems = findChildren(menuItems);
  return newMenuItems;
};

const getSideNavMenuItem = (navItem) =>
  navItem.map((nav) => {
    return {
      key: nav.key,
      userTypes: nav.userTypes,
      alwaysVisible: nav.alwaysVisible,
      superAdminOnly: nav.superAdminOnly,
      label: (
        <MenuItem
          title={nav.title}
          {...(nav.isGroupTitle ? {} : { path: nav.path, icon: nav.icon })}
        />
      ),
      ...(nav.isGroupTitle ? { type: 'group' } : {}),
      ...(nav.submenu.length > 0
        ? { children: getSideNavMenuItem(nav.submenu) }
        : {}),
    };
  });

const getTopNavMenuItem = (navItem) =>
  navItem.map((nav) => {
    return {
      key: nav.key,
      userTypes: nav.userTypes,
      alwaysVisible: nav.alwaysVisible,
      superAdminOnly: nav.superAdminOnly,
      label: (
        <MenuItem
          icon={nav.icon}
          title={nav.title}
          {...(nav.isGroupTitle ? {} : { path: nav.path })}
        />
      ),
      ...(nav.submenu.length > 0
        ? { children: getTopNavMenuItem(nav.submenu) }
        : {}),
    };
  });

const SideNavContent = (props) => {
  const { routeInfo, hideGroupTitle, sideNavTheme = SIDE_NAV_LIGHT } = props;

  const menuItems = useMemo(() => getSideNavMenuItem(navigationConfig), []);

  const user = useSelector((state) => state?.auth?.user);
  const accessMenus = (user?.roles?.[0] || user?.role)?.access_menus;

  const newMenuItems = useMemo(
    () => getUserAccessMenu({ menuItems, accessMenus, userType: user?.type }),
    [accessMenus, menuItems, user?.type]
  );

  return (
    <Menu
      mode="inline"
      items={newMenuItems}
      selectedKeys={[routeInfo?.key]}
      style={{ height: '100%', borderInlineEnd: 0 }}
      defaultOpenKeys={setDefaultOpen(routeInfo?.key)}
      className={hideGroupTitle ? 'hide-group-title' : ''}
      theme={sideNavTheme === SIDE_NAV_LIGHT ? 'light' : 'dark'}
    />
  );
};

const TopNavContent = () => {
  const topNavColor = useSelector((state) => state.theme.topNavColor);

  const menuItems = useMemo(() => getTopNavMenuItem(navigationConfig), []);

  const user = useSelector((state) => state?.auth?.user);
  const accessMenus = (user?.roles?.[0] || user?.role)?.access_menus;

  const newMenuItems = useMemo(
    () => getUserAccessMenu({ menuItems, accessMenus, userType: user?.type }),
    [accessMenus, menuItems, user?.type]
  );

  return (
    <Menu
      mode="horizontal"
      items={newMenuItems}
      style={{ backgroundColor: topNavColor }}
    />
  );
};

const MenuContent = (props) => {
  return props.type === NAV_TYPE_SIDE ? (
    <SideNavContent {...props} />
  ) : (
    <TopNavContent {...props} />
  );
};

export default MenuContent;
