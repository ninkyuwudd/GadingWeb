import React from 'react';

import { Card } from 'antd';

export const BookingSection = ({
  icon,
  title,
  extra,
  subtitle,
  children,
  tone = 'blue',
}) => (
  <Card bordered={false} className={`booking-section booking-section--${tone}`}>
    <div className="booking-section__heading">
      <div className="booking-section__title-group">
        <span aria-hidden="true" className="booking-section__icon">
          {icon}
        </span>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {extra && <div className="booking-section__extra">{extra}</div>}
    </div>
    {children}
  </Card>
);

export const InfoField = ({ wide, label, value, children }) => (
  <div className={`booking-field${wide ? ' booking-field--wide' : ''}`}>
    <span className="booking-field__label">{label}</span>
    <div className="booking-field__value">{children || value || '-'}</div>
  </div>
);
