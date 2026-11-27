import React from 'react';
import ApexChart from 'react-apexcharts';

import { Card } from 'antd';
import PropTypes from 'prop-types';
import { apexPieChartDefaultOption } from 'constants/ChartConstant';

const defaultOption = apexPieChartDefaultOption;

const Chart = (props) => {
  return <ApexChart {...props} />;
};

const DonutChartWidget = (props) => {
  const {
    width,
    title,
    extra,
    series,
    labels,
    height,
    bodyClass,
    customOptions,
  } = props;
  let options = JSON.parse(JSON.stringify(defaultOption));
  options.labels = labels;
  options.plotOptions.pie.donut.labels.total.label = title;
  if (!title) {
    options.plotOptions.pie.donut.labels.show = false;
  }
  if (customOptions) {
    options = { ...options, ...customOptions };
  }
  return (
    <Card>
      <div className={`text-center ${bodyClass}`}>
        <Chart
          type="donut"
          width={width}
          series={series}
          height={height}
          options={options}
        />
        {extra}
      </div>
    </Card>
  );
};

DonutChartWidget.propTypes = {
  labels: PropTypes.array,
  title: PropTypes.string,
  extra: PropTypes.element,
  bodyClass: PropTypes.string,
  series: PropTypes.array.isRequired,
};

DonutChartWidget.defaultProps = {
  title: '',
  series: [],
  labels: [],
  height: 250,
  width: '100%',
};

export default DonutChartWidget;
