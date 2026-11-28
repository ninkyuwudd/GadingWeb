import React, { useMemo, useState, useEffect, useCallback } from 'react';

import _ from 'lodash';
import i18n from 'lang';
import { Tree, Select } from 'antd';
import navigationConfig from 'configs/NavigationConfig';

const actionOptions = ['VIEW', 'ADD', 'EDIT', 'DELETE'];

const TreeChildren = ({
  name,
  title,
  disabled,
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

  const onChange = (actions) => {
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
      _.map(actionOptions, (opt) => ({
        label: opt,
        value: opt,
      })),
    []
  );

  return !submenu.length ? (
    <div>
      <div>{t(title)}</div>
      <Select
        id={title}
        value={value}
        mode="multiple"
        options={options}
        onChange={onChange}
        disabled={disabled}
        style={{ width: '250px' }}
        placeholder={t('general.select')}
      />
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
