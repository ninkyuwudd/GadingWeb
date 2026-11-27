import React, { Suspense } from 'react';
import { Route, Switch, Redirect, useRouteMatch } from 'react-router-dom';

import Loading from 'components/shared-components/Loading';

const PageRouter = ({ to, from, align, cover, routes }) => {
  const { url } = useRouteMatch();
  const loadingProps = { align, cover };
  return (
    <Suspense fallback={<Loading {...loadingProps} />}>
      <Switch>
        {routes.map((route, idx) => (
          <Route
            key={idx}
            component={route.component}
            path={`${url}/${route.path}`}
          />
        ))}
        <Redirect to={to} from={from} />
      </Switch>
    </Suspense>
  );
};

export default PageRouter;
