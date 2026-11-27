import { useState } from 'react';

export const useSelectedDisclosure = () => {
  const [selected, setSelected] = useState(null);
  const onOpen = () => setSelected({});
  const onClose = () => setSelected(null);
  const onSelected = (data) => setSelected(data);

  return {
    onOpen,
    onClose,
    onSelected,
    open: !!selected,
  };
};
