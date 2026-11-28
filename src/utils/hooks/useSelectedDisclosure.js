import { useState } from 'react';

import _ from 'lodash';

export const useSelectedDisclosure = () => {
  const [selected, setSelected] = useState(null);
  const onOpen = () => setSelected({});
  const onClose = () => setSelected(null);
  const onSelected = (data) => setSelected(data);
  const isEditing = !!_.size(_.keys(selected));

  return {
    onOpen,
    onClose,
    selected,
    isEditing,
    onSelected,
    open: !!selected,
  };
};
