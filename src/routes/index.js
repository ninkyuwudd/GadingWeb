import React from 'react';
import { Route, Navigate, Routes as RouterRoutes } from 'react-router-dom';

import { AUTHENTICATED_ENTRY } from 'configs/AppConfig';
import { publicRoutes, protectedRoutes } from 'configs/RoutesConfig';

import AppRoute from './AppRoute';
import PublicRoute from './PublicRoute';
import ProtectedRoute from './ProtectedRoute';

const Routes = () => {
  return (
    <RouterRoutes>
      <Route path="/" element={<ProtectedRoute />}>
        <Route
          path="/"
          element={<Navigate to={AUTHENTICATED_ENTRY} replace />}
        />
        {protectedRoutes.map((route, index) => {
          return (
            <Route
              element={
                <AppRoute
                  routeKey={route.key}
                  component={route.component}
                  {...route.meta}
                />
              }
              path={route.path}
              key={route.key + index}
            />
          );
        })}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="/" element={<PublicRoute />}>
        {publicRoutes.map((route) => {
          return (
            <Route
              element={
                <AppRoute
                  routeKey={route.key}
                  component={route.component}
                  {...route.meta}
                />
              }
              key={route.path}
              path={route.path}
            />
          );
        })}
      </Route>
    </RouterRoutes>
  );
};

export default Routes;
