import { useState } from 'react';

import _ from 'lodash';

// `open` is kept separate from `selected` so that closing a modal does not
// clear its data immediately. Otherwise the title/content would switch
// (e.g. "Ubah" -> "Tambah", fields emptied) while antd plays the close
// animation, which makes the modal look like it disappears abruptly.
// `selected` is replaced on the next onOpen/onSelected.
export const useSelectedDisclosure = () => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const onOpen = () => {
    setSelected({});
    setOpen(true);
  };
  const onClose = () => setOpen(false);
  const onSelected = (data) => {
    setSelected(data);
    setOpen(true);
  };
  const isEditing = !!_.size(_.keys(selected));

  return {
    open,
    onOpen,
    onClose,
    selected,
    isEditing,
    onSelected,
  };
};
