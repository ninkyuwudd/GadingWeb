import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { onBlankLayout } from 'store/slices/themeSlice';

const AppRoute = ({ blankLayout, component: Component, ...props }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const isBlank = blankLayout ? true : false;
    dispatch(onBlankLayout(isBlank));
  }, [blankLayout, dispatch]);

  return <Component {...props} />;
};

export default AppRoute;
