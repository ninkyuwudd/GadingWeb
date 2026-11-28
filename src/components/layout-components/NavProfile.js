import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styled from '@emotion/styled';
import { Avatar, Dropdown } from 'antd';
import { onLogout } from 'store/slices/authSlice';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import Flex from 'components/shared-components/Flex';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import {
  SPACER,
  FONT_SIZES,
  FONT_WEIGHT,
  MEDIA_QUERIES,
} from 'constants/ThemeConstant';

import NavItem from './NavItem';

const Icon = styled.div(() => ({
  fontSize: FONT_SIZES.LG,
}));

const Profile = styled.div(() => ({
  display: 'flex',
  alignItems: 'center',
}));

const UserInfo = styled('div')`
  padding-left: ${SPACER[2]};

  @media ${MEDIA_QUERIES.MOBILE} {
    display: none;
  }
`;

const Name = styled.div(() => ({
  fontWeight: FONT_WEIGHT.SEMIBOLD,
}));

const Title = styled.span(() => ({
  opacity: 0.8,
}));

// const MenuItem = (props) => (
// 	<Flex as="a" href={props.path} alignItems="center" gap={SPACER[2]}>
// 		<Icon>{props.icon}</Icon>
// 		<span>{props.label}</span>
// 	</Flex>
// )

const MenuItemSignOut = (props) => {
  const dispatch = useDispatch();

  const handleSignOut = () => {
    dispatch(onLogout());
  };

  return (
    <div onClick={handleSignOut}>
      <Flex gap={SPACER[2]} alignItems="center">
        <Icon>
          <LogoutOutlined />
        </Icon>
        <span>{props.label}</span>
      </Flex>
    </div>
  );
};
const MenuProfile = (props) => {
  const navigate = useNavigate();
  // const dispatch = useDispatch();

  // const handleSignOut = () => {
  //   dispatch(onLogout());
  // };

  return (
    <div
      onClick={() => {
        navigate(`${APP_PREFIX_PATH}/profile`);
      }}
    >
      <Flex gap={SPACER[2]} alignItems="center">
        <Icon>
          <UserOutlined />
        </Icon>
        <span>{props.label}</span>
      </Flex>
    </div>
  );
};

const items = [
  {
    key: 'Profile',
    label: <MenuProfile label="Profile" />,
  },
  {
    key: 'Sign Out',
    label: <MenuItemSignOut label="Sign Out" />,
  },
];

export const NavProfile = ({ mode }) => {
  const user = useSelector((state) => state.auth?.user);
  return (
    <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
      <NavItem mode={mode}>
        <Profile>
          <Avatar
            src={user?.profile?.image_path_full || '/img/avatars/profile.jpeg'}
          />
          <UserInfo className="profile-text">
            <Name>{user?.name}</Name>
            <Title>{user?.roles?.[0].name_alias}</Title>
          </UserInfo>
        </Profile>
      </NavItem>
    </Dropdown>
  );
};

export default NavProfile;
