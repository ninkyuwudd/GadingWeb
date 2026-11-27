import { useState } from 'react';

export const useDisclosure = () => {
  const [open, setOpen] = useState(false);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  const onToggle = (isOpen) => setOpen(isOpen);

  return {
    open,
    onOpen,
    onClose,
    onToggle,
  };
};
