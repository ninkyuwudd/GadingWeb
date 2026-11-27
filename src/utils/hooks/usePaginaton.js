import { useState } from 'react';

export const usePagination = () => {
  const pageSize = 10;
  const defaultPage = 1;

  const [page, onPaginationChange] = useState(defaultPage);
  const onResetPaginationChange = () => onPaginationChange(defaultPage);

  const offset = pageSize * (page - 1);

  return {
    page,
    offset,
    pageSize,
    onPaginationChange,
    onResetPaginationChange,
  };
};
