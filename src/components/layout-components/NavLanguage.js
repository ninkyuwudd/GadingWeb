/** @jsxImportSource @emotion/react */
import { useSelector, useDispatch } from 'react-redux';

import i18n from 'i18next';
import { Dropdown } from 'antd';
import { css } from '@emotion/react';
import { baseTheme } from 'configs/ThemeConfig';
import { SPACER } from 'constants/ThemeConstant';
import lang from 'assets/data/language.data.json';
import Flex from 'components/shared-components/Flex';
import { onLocaleChange } from 'store/slices/themeSlice';
import { DownOutlined, CheckOutlined, GlobalOutlined } from '@ant-design/icons';

import NavItem from './NavItem';

function getLanguageDetail(locale) {
  const data = lang.filter((elm) => elm.langId === locale);
  return data[0];
}

const SelectedLanguage = () => {
  const locale = useSelector((state) => state.theme.locale);

  const language = getLanguageDetail(locale);
  const { icon, langName } = language;

  return (
    <Flex alignItems="center">
      <img
        alt={langName}
        style={{ maxWidth: '20px' }}
        src={`/img/flags/${icon}.png`}
      />
      <span className="font-weight-semibold ml-2">
        {langName} <DownOutlined className="font-size-xs" />
      </span>
    </Flex>
  );
};

const MenuItem = (props) => {
  const locale = useSelector((state) => state.theme.locale);

  const dispatch = useDispatch();

  const handleLocaleChange = (langId) => {
    dispatch(onLocaleChange(langId));
    i18n.changeLanguage(langId);
  };

  return (
    <span>
      <Flex
        gap={SPACER[4]}
        alignItems="center"
        justifyContent="space-between"
        onClick={() => handleLocaleChange(props.langId)}
      >
        <Flex gap={SPACER[2]} alignItems="center">
          <img
            alt={props.langName}
            style={{ maxWidth: '20px' }}
            src={`/img/flags/${props.icon}.png`}
          />
          <span className="font-weight-normal ml-2">{props.langName}</span>
        </Flex>
        {locale === props.langId ? (
          <CheckOutlined
            css={css`
              color: ${baseTheme.colorSuccess};
            `}
          />
        ) : null}
      </Flex>
    </span>
  );
};

const items = [
  {
    key: 'En',
    label: <MenuItem icon="us" langId="en" langName="English" />,
  },
  {
    key: 'Ch',
    label: <MenuItem icon="cn" langId="zh" langName="Chinese" />,
  },
  {
    key: 'Fr',
    label: <MenuItem icon="fr" langId="fr" langName="French" />,
  },
  {
    key: 'Jp',
    label: <MenuItem icon="jp" langId="ja" langName="Janpanese" />,
  },
];

export const NavLanguage = ({ mode, configDisplay }) => {
  return (
    <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
      {configDisplay ? (
        <a href="#/" className="text-gray" onClick={(e) => e.preventDefault()}>
          <SelectedLanguage />
        </a>
      ) : (
        <NavItem mode={mode}>
          <GlobalOutlined className="nav-icon mr-0" />
        </NavItem>
      )}
    </Dropdown>
  );
};

export default NavLanguage;
