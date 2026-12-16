import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

import './qr-print.css';

// Renders its children straight into <body> and opens the print dialog; only
// this area is printed (see qr-print.css). onDone runs after printing.
const PrintArea = ({ onDone, children }) => {
  useEffect(() => {
    const done = () => onDone?.();
    window.addEventListener('afterprint', done);
    // Give the QR codes a moment to render before printing.
    const timer = setTimeout(() => window.print(), 300);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div className="gm-print-area">{children}</div>,
    document.body
  );
};

export default PrintArea;
