import React from 'react';
import { useNavigate } from 'react-router-dom';

import { Breadcrumb } from 'antd';
import { LeftCircleOutlined } from '@ant-design/icons';

const LayoutContainer = ({ goBack, children, breadcrumbs }) => {
  const navigate = useNavigate();

  const back = () => navigate(goBack, { replace: true });

  return (
    <>
      <div className="container">
        <div className="d-flex align-items-center mb-3">
          {!!goBack && (
            <div onClick={back} className="font-size-md mr-3 cursor-pointer">
              <LeftCircleOutlined className="font-size-md ml-0" />
            </div>
          )}
          {breadcrumbs?.length ? (
            <div>
              <Breadcrumb separator=">">
                {breadcrumbs
                  .filter((breadcrumb) => breadcrumb !== '')
                  .map((name, index) => (
                    <Breadcrumb.Item
                      className={
                        index === breadcrumbs.length - 1
                          ? 'text-primary font-weight-bold'
                          : ''
                      }
                      key={index}
                    >
                      {name}
                    </Breadcrumb.Item>
                  ))}
              </Breadcrumb>
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </>
  );
};

export default LayoutContainer;
