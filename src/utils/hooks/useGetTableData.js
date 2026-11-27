export const useGetTableData = ({ total, offset, data = [] }) => {
  const rows = data.map((row, index) => ({
    ...row,
    key: index,
    number: offset + index + 1,
  }));

  return {
    rows,
    total,
  };
};
