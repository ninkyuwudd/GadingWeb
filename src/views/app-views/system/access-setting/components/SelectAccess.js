import React, { useMemo, useState, useEffect, useCallback } from 'react';

import _ from 'lodash';
import i18n from 'lang';
import { Tree, Select } from 'antd';
import navigationConfig from 'configs/NavigationConfig';

const actionOptions = ['VIEW', 'ADD', 'EDIT', 'DELETE'];

const actionLabels = {
  EDIT: 'Ubah',
  ADD: 'Tambah',
  VIEW: 'Lihat',
  DELETE: 'Hapus',
};

// What each page can really do; only these are offered. Menus not listed
// can only be viewed (e.g. reports).
const menuActions = {
  machine: actionOptions,
  customer: actionOptions,
  userSetting: actionOptions,
  bannerSetting: actionOptions,
  technician: ['VIEW', 'EDIT'],
  headTechnician: ['VIEW', 'EDIT'],
  adminCs: ['VIEW', 'ADD', 'EDIT'],
  noteSuggestionSetting: actionOptions,
  accessSetting: ['VIEW', 'ADD', 'EDIT'],
};

export const getMenuActions = (name) => menuActions[name] || ['VIEW'];

// Menus whose visibility does not depend on this setting (shown as a hint).
const fixedAccessNote = (page) => {
  if (page.superAdminOnly) return 'Khusus Super Admin';
  if (page.userTypes) return 'Otomatis untuk Admin & Super Admin';
  return null;
};

const TreeChildren = ({
  name,
  title,
  disabled,
  fixedNote,
  checkedKeys,
  submenu = [],
  onCheckedKeys,
  selectedAccessMenus,
  onSelectedAccessMenus,
}) => {
  const { t } = i18n;
  const [value, setValue] = useState(null);

  useEffect(() => {
    setValue(_.find(selectedAccessMenus, (x) => x.name === name)?.actions);
  }, [name, selectedAccessMenus]);

  const onChange = (picked) => {
    const allowed = getMenuActions(name);
    const actions = (picked || []).filter((action) => allowed.includes(action));
    let checked = checkedKeys;
    let selected = selectedAccessMenus;
    const index = selected.findIndex((x) => x.name === name);

    if (index >= 0) {
      selected[index].actions = actions;
    } else {
      selected.push({ name, actions });
      checked.push(name);
    }

    setValue(actions);

    if (!actions?.length) {
      onCheckedKeys([...checked].filter((key) => key != name));
      onSelectedAccessMenus([...selected].filter((x) => x.name != name));
    } else {
      onCheckedKeys([...checked]);
      onSelectedAccessMenus([...selected]);
    }
  };

  const options = useMemo(
    () =>
      _.map(getMenuActions(name), (opt) => ({
        value: opt,
        label: actionLabels[opt],
      })),
    [name]
  );

  return !submenu.length ? (
    <div>
      <div>{t(title)}</div>
      <Select
        id={title}
        mode="multiple"
        options={options}
        onChange={onChange}
        disabled={disabled}
        style={{ width: '250px' }}
        placeholder={t('general.select')}
        value={value?.filter((action) => getMenuActions(name).includes(action))}
      />
      {fixedNote && (
        <div>
          <small>{fixedNote}</small>
        </div>
      )}
    </div>
  ) : (
    t(title)
  );
};

const SelectAccess = ({ onChange, value = [] }) => {
  const [checkedKeys, setCheckedKeys] = useState([]);
  const selectedAccessMenus = value;
  const setSelectedAccessMenus = onChange;

  useEffect(() => {
    setCheckedKeys(selectedAccessMenus.map((item) => item.name));
  }, [selectedAccessMenus]);

  const getFlattenNavConfig = useCallback(
    (menu) =>
      _.flatMapDeep(menu, (item) => {
        const { submenu, ...rest } = item;
        return [{ ...rest, submenu }, ...getFlattenNavConfig(submenu)];
      }),
    []
  );

  const flattenNavConfig = useMemo(
    () => getFlattenNavConfig(navigationConfig),
    [getFlattenNavConfig]
  );

  const getTreeData = useCallback(
    (pages) =>
      _.map(pages, (page, index) => ({
        key: page.key,
        children: getTreeData(page.submenu),
        title: (
          <TreeChildren
            key={index}
            name={page.key}
            title={page.title}
            submenu={page.submenu}
            checkedKeys={checkedKeys}
            onCheckedKeys={setCheckedKeys}
            fixedNote={fixedAccessNote(page)}
            selectedAccessMenus={selectedAccessMenus}
            onSelectedAccessMenus={setSelectedAccessMenus}
          />
        ),
      })),
    [checkedKeys, selectedAccessMenus, setSelectedAccessMenus]
  );

  const treeData = useMemo(() => getTreeData(navigationConfig), [getTreeData]);

  const onCheck = (values) => {
    const filteredKeys = _.filter(
      values,
      (key) =>
        !_.find(flattenNavConfig, (x) => x.key === key && x.submenu.length)
    );

    let actions = [actionOptions[0]];

    const newSelected = filteredKeys.map(
      (key) =>
        selectedAccessMenus.find((x) => x.name === key) ?? {
          actions,
          name: key,
        }
    );

    setCheckedKeys(filteredKeys);
    setSelectedAccessMenus(newSelected);
  };

  return (
    <Tree
      onCheck={onCheck}
      selectedKeys={[]}
      treeData={treeData}
      checkedKeys={checkedKeys}
      checkable
    />
  );
};

export default SelectAccess;
