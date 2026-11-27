import React from 'react';
import CopyToClipboard from 'react-copy-to-clipboard';
import { useSelector, useDispatch } from 'react-redux';
import { useThemeSwitcher } from 'react-css-theme-switcher';

import utils from 'utils/index';
import { CopyOutlined } from '@ant-design/icons';
import { Radio, Switch, Button, message } from 'antd';
import ColorPicker from 'components/shared-components/ColorPicker';
import {
  DIR_RTL,
  DIR_LTR,
  NAV_TYPE_TOP,
  NAV_TYPE_SIDE,
  SIDE_NAV_DARK,
  SIDE_NAV_LIGHT,
} from 'constants/ThemeConstant';
import {
  onSwitchTheme,
  onNavTypeChange,
  onNavStyleChange,
  onDirectionChange,
  toggleCollapsedNav,
  onTopNavColorChange,
  onHeaderNavColorChange,
} from 'store/slices/themeSlice';

import NavLanguage from './NavLanguage';

const colorOptions = ['#3e82f7', '#24a772', '#de4436', '#924aca', '#193550'];

const ListOption = ({ name, selector, disabled, vertical }) => (
  <div
    className={`my-4 ${vertical ? '' : 'd-flex align-items-center justify-content-between'}`}
  >
    <div
      className={`${disabled ? 'opacity-0-3' : ''} ${vertical ? 'mb-3' : ''}`}
    >
      {name}
    </div>
    <div>{selector}</div>
  </div>
);

export const ThemeConfigurator = () => {
  const dispatch = useDispatch();

  const {
    locale,
    navType,
    direction,
    topNavColor,
    sideNavTheme,
    navCollapsed,
    currentTheme,
    headerNavColor,
  } = useSelector((state) => state.theme);

  const isNavTop = navType === NAV_TYPE_TOP;
  const isCollapse = navCollapsed;

  const { themes, switcher } = useThemeSwitcher();

  const toggleTheme = (isChecked) => {
    onHeaderNavColorChange('');
    const changedTheme = isChecked ? 'dark' : 'light';
    dispatch(onSwitchTheme(changedTheme));
    switcher({ theme: themes[changedTheme] });
  };

  const ontopNavColorClick = (value) => {
    dispatch(onHeaderNavColorChange(''));
    const { rgb } = value;
    const rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`;
    const hex = utils.rgbaToHex(rgba);
    dispatch(onTopNavColorChange(hex));
  };

  const onHeaderNavColorClick = (value) => {
    const { rgb } = value;
    const rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`;
    const hex = utils.rgbaToHex(rgba);
    dispatch(onHeaderNavColorChange(hex));
  };

  const onNavTypeClick = (value) => {
    dispatch(onHeaderNavColorChange(''));
    if (value === NAV_TYPE_TOP) {
      onTopNavColorChange(colorOptions[0]);
      toggleCollapsedNav(false);
    }
    dispatch(onNavTypeChange(value));
  };

  const haddleNavStyleChange = (style) => {
    dispatch(onNavStyleChange(style));
  };

  const genCopySettingJson = (configState) =>
    JSON.stringify(configState, null, 2);

  const handleToggleCollapseNav = () => {
    dispatch(toggleCollapsedNav(!navCollapsed));
  };

  const handleDirectionChange = (dir) => {
    dispatch(onDirectionChange(dir));
  };

  return (
    <>
      <div className="mb-5">
        <h4 className="mb-3 font-weight-bold">Navigation</h4>
        {isNavTop ? (
          <ListOption
            selector={
              <ColorPicker
                color={topNavColor}
                colorChange={ontopNavColorClick}
              />
            }
            name="Top Nav Color:"
            vertical
          />
        ) : (
          <ListOption
            selector={
              <ColorPicker
                color={headerNavColor}
                colorChange={onHeaderNavColorClick}
              />
            }
            name="Header Nav Color:"
            vertical
          />
        )}

        <ListOption
          selector={
            <Radio.Group
              size="small"
              value={navType}
              onChange={(e) => onNavTypeClick(e.target.value)}
            >
              <Radio.Button value={NAV_TYPE_SIDE}>Side</Radio.Button>
              <Radio.Button value={NAV_TYPE_TOP}>Top</Radio.Button>
            </Radio.Group>
          }
          name="Navigation Type:"
        />
        <ListOption
          selector={
            <Radio.Group
              size="small"
              disabled={isNavTop}
              value={sideNavTheme}
              onChange={(e) => haddleNavStyleChange(e.target.value)}
            >
              <Radio.Button value={SIDE_NAV_LIGHT}>Light</Radio.Button>
              <Radio.Button value={SIDE_NAV_DARK}>Dark</Radio.Button>
            </Radio.Group>
          }
          disabled={isNavTop}
          name="Side Nav Color:"
        />
        <ListOption
          selector={
            <Switch
              disabled={isNavTop}
              checked={isCollapse}
              onChange={handleToggleCollapseNav}
            />
          }
          disabled={isNavTop}
          name="Side Nav Collapse:"
        />
        <ListOption
          selector={
            <Switch onChange={toggleTheme} checked={currentTheme === 'dark'} />
          }
          name="Dark Theme:"
        />
        <ListOption
          selector={
            <Radio.Group
              size="small"
              value={direction}
              onChange={(e) => handleDirectionChange(e.target.value)}
            >
              <Radio.Button value={DIR_LTR}>LTR</Radio.Button>
              <Radio.Button value={DIR_RTL}>RTL</Radio.Button>
            </Radio.Group>
          }
          name="Direction:"
        />
      </div>
      <div className="mb-5">
        <h4 className="mb-3 font-weight-bold">Locale</h4>
        <ListOption name="Language:" selector={<NavLanguage configDisplay />} />
      </div>
      <div>
        <CopyToClipboard
          onCopy={() =>
            message.success(
              'Copy Success, please paste it to src/configs/AppConfig.js THEME_CONFIG variable.'
            )
          }
          text={genCopySettingJson({
            locale,
            navType,
            direction,
            topNavColor,
            sideNavTheme,
            navCollapsed,
            currentTheme,
            headerNavColor,
          })}
        >
          <Button icon={<CopyOutlined />} block>
            <span>Copy Setting</span>
          </Button>
        </CopyToClipboard>
      </div>
    </>
  );
};

export default ThemeConfigurator;
