import ApexChart from 'react-apexcharts';
import { useResizeDetector } from 'react-resize-detector';
import React, { useRef, useEffect, useCallback } from 'react';

import PropTypes from 'prop-types';
import { DIR_RTL } from 'constants/ThemeConstant';
import Card from 'components/shared-components/Card';
import {
  apexBarChartDefaultOption,
  apexLineChartDefaultOption,
  apexAreaChartDefaultOption,
} from 'constants/ChartConstant';

const titleStyle = {
  zIndex: '1',
  position: 'absolute',
};

const extraStyle = {
  right: '0',
  zIndex: '1',
  top: '-2px',
  position: 'absolute',
};

const getChartTypeDefaultOption = (type) => {
  switch (type) {
    case 'line':
      return apexLineChartDefaultOption;
    case 'bar':
      return apexBarChartDefaultOption;
    case 'area':
      return apexAreaChartDefaultOption;
    default:
      return apexLineChartDefaultOption;
  }
};

const ChartWidget = ({
  card,
  type,
  title,
  width,
  xAxis,
  extra,
  series,
  height,
  direction,
  bodyClass,
  customOptions,
}) => {
  let options = JSON.parse(JSON.stringify(getChartTypeDefaultOption(type)));
  const isMobile = window.innerWidth < 768;

  const setLegendOffset = useCallback(() => {
    if (chartRef.current) {
      const lengend = chartRef.current.querySelector('div.apexcharts-legend');
      if (lengend) {
        lengend.style.marginRight = `${isMobile ? 0 : extraRef.current?.offsetWidth}px`;
        if (direction === DIR_RTL) {
          lengend.style.right = 'auto';
          lengend.style.left = '0';
        }
        if (isMobile) {
          lengend.style.position = 'relative';
          lengend.style.top = 0;
          lengend.style.justifyContent = 'start';
          lengend.style.padding = 0;
        }
      }
    }
  }, [chartRef, extraRef, direction, isMobile]);

  useEffect(() => {
    setLegendOffset();
  }, [setLegendOffset]);

  const extraRef = useRef(null);
  const chartRef = useRef();

  options.xaxis.categories = xAxis;
  if (customOptions) {
    options = { ...options, ...customOptions };
  }

  const onResize = () => {
    setTimeout(() => {
      setLegendOffset();
    }, 600);
  };

  const { ref: resizeRef } = useResizeDetector({
    onResize: () => {
      onResize();
    },
  });

  const renderChart = () => (
    <div ref={resizeRef}>
      <div
        ref={chartRef}
        className="chartRef"
        style={direction === DIR_RTL ? { direction: 'ltr' } : {}}
      >
        <ApexChart
          type={type}
          width={width}
          series={series}
          height={height}
          options={options}
        />
      </div>
    </div>
  );

  return (
    <>
      {card ? (
        <Card>
          <div className={`position-relative ${bodyClass}`}>
            {<div style={!isMobile ? titleStyle : {}}>{title}</div> && (
              <h4
                className="font-weight-bold"
                style={!isMobile ? titleStyle : {}}
              >
                {title}
              </h4>
            )}
            {extra && (
              <div ref={extraRef} style={!isMobile ? extraStyle : {}}>
                {extra}
              </div>
            )}
            {renderChart()}
          </div>
        </Card>
      ) : (
        renderChart()
      )}
    </>
  );
};

ChartWidget.propTypes = {
  card: PropTypes.bool,
  xAxis: PropTypes.array,
  type: PropTypes.string,
  extra: PropTypes.element,
  bodyClass: PropTypes.string,
  customOptions: PropTypes.object,
  series: PropTypes.array.isRequired,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

ChartWidget.defaultProps = {
  series: [],
  card: true,
  height: 300,
  type: 'line',
  width: '100%',
};

export default ChartWidget;
