import React from 'react';
import Frame from 'react-frame-component';

const DemoFrame = ({ height, children, className }) => {
  return (
    <Frame
      head={
        <link type="text/css" rel="stylesheet" href="/css/light-theme.css" />
      }
      style={{ height: `${height ? height : '200px'}` }}
    >
      <div className={className}>{children}</div>
    </Frame>
  );
};

export default DemoFrame;
