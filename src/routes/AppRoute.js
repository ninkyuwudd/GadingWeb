import { Link } from 'react-router-dom';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Button, notification } from 'antd';
import { useQueryClient } from '@tanstack/react-query';
import { useGetMyProfile } from 'services/api/account';
import { onBlankLayout } from 'store/slices/themeSlice';
import { subscribeToMessages } from 'configs/FirebaseNotification';

const AppRoute = ({ blankLayout, component: Component, ...props }) => {
  const token = useSelector((state) => state.auth?.user);
  const type = useSelector((state) => state.auth?.user?.type);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [api, contextHolder] = notification.useNotification();

  useGetMyProfile({
    enabled: Boolean(token && !blankLayout),
  });

  useEffect(() => {
    const isBlank = blankLayout ? true : false;
    dispatch(onBlankLayout(isBlank));
  }, [blankLayout, dispatch]);

  useEffect(() => {
    if (!token || blankLayout) return undefined;
    return subscribeToMessages((payload) => {
      queryClient.invalidateQueries({ queryKey: ['get-inbox-count'] });
      queryClient.invalidateQueries({ queryKey: ['get-inbox'] });
      const path =
        type === 'HEAD_TECH'
          ? 'head-technician'
          : type === 'TECH'
            ? 'technician'
            : 'admin-cs';
      api.open({
        description: payload.notification?.body,
        message: payload.notification?.title || 'Notifikasi',
        btn: payload.data?.id ? (
          <Link to={`/app/${path}/booking/${payload.data.id}`}>
            <Button size="small" type="primary">
              Lihat Detail
            </Button>
          </Link>
        ) : null,
      });
    });
  }, [api, blankLayout, queryClient, token, type]);

  return (
    <>
      {contextHolder}
      <Component {...props} />
    </>
  );
};

export default AppRoute;
