import React, { useState } from 'react';
import ReactTooltip from 'react-tooltip';
import { Geography, Geographies, ComposableMap } from 'react-simple-maps';

import utils from 'utils';
import PropTypes from 'prop-types';
import { Row, Col, Card, Grid, Badge } from 'antd';
import WorldMap from 'assets/maps/world-countries-sans-antarctica.json';

const { useBreakpoint } = Grid;
const geoUrl = WorldMap;
const mapColor = '#F5F4F6';
const hoverPercentage = -10;

const getHighlightedRegion = (name, data) => {
  if (data.length > 0 || name) {
    for (let i = 0; i < data.length; i++) {
      const elm = data[i];
      if (name === elm.name) {
        return elm.color;
      }
    }
    return mapColor;
  }
  return mapColor;
};

const getRegionHoverColor = (name, data) => {
  if (data.length > 0 || name) {
    for (let i = 0; i < data.length; i++) {
      const elm = data[i];
      if (name === elm.name) {
        return utils.shadeColor(elm.color, hoverPercentage);
      }
    }
    return utils.shadeColor(mapColor, hoverPercentage);
  }
  return utils.shadeColor(mapColor, hoverPercentage);
};

const getRegionValue = (name, data) => {
  if (data.length > 0 || name) {
    for (let i = 0; i < data.length; i++) {
      const elm = data[i];
      if (name === elm.name) {
        return `${elm.name} — ${elm.value}`;
      }
    }
    return '';
  }
  return '';
};

const MapChart = ({ data, mapType, mapSource, setTooltipContent }) => {
  return (
    <ComposableMap
      style={{
        transform: `${mapType === 'world' ? 'translateY(20px)' : 'none'}`,
      }}
      data-tip=""
      height={380}
      projectionConfig={{ scale: 145 }}
    >
      <Geographies geography={mapSource}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const geoName =
              mapType === 'world' ? geo.properties.name : geo.properties.NAME_1;
            return (
              <Geography
                onMouseLeave={() => {
                  setTooltipContent('');
                }}
                onMouseEnter={() => {
                  setTooltipContent(getRegionValue(geoName, data));
                }}
                style={{
                  hover: {
                    outline: 'none',
                    fill: getRegionHoverColor(geoName, data),
                  },
                }}
                geography={geo}
                key={geo.rsmKey}
                stroke="#D6D6DA"
                fill={getHighlightedRegion(geoName, data)}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
};

const Map = (props) => {
  const { data, mapType, mapSource } = props;
  const [content, setContent] = useState('');
  return (
    <>
      <MapChart
        data={data}
        mapType={mapType}
        mapSource={mapSource}
        setTooltipContent={setContent}
      />
      <ReactTooltip>{content}</ReactTooltip>
    </>
  );
};

const renderDataList = (data) => {
  const list = data.map((elm) => (
    <div
      key={elm.name}
      className="d-flex align-items-center justify-content-between mb-3"
    >
      <div>
        <Badge color={elm.color} />
        <span className="text-gray-light mx-2">{elm.name}</span>
      </div>
      <span className="font-weight-bold text-dark">{elm.value}</span>
    </div>
  ));
  return list;
};

export const RegiondataWidget = (props) => {
  const { data, list, title, mapType, content, mapSource } = props;
  const isMobile = !utils.getBreakPoint(useBreakpoint()).includes('lg');
  return (
    <Card styles={{ body: { padding: 0 } }}>
      <Row>
        <Col lg={7} xs={24} sm={24} md={24} className="border-right">
          <div className="d-flex flex-column p-3 justify-content-between h-100">
            <div>{title && <h4 className="font-weight-bold">{title}</h4>}</div>
            <div>{content}</div>
            <div>{list ? list : renderDataList(data)}</div>
          </div>
        </Col>
        <Col xs={24} sm={24} md={24} lg={17}>
          <div
            style={{ minHeight: isMobile ? 200 : 435 }}
            className="d-flex flex-column justify-content-center"
          >
            <div className="p-3 w-100">
              <Map data={data} mapType={mapType} mapSource={mapSource} />
            </div>
          </div>
        </Col>
      </Row>
    </Card>
  );
};

RegiondataWidget.propTypes = {
  data: PropTypes.array,
  title: PropTypes.string,
  list: PropTypes.element,
  mapType: PropTypes.string,
  content: PropTypes.element,
  mapSource: PropTypes.object,
};

RegiondataWidget.defaultProps = {
  data: [],
  mapType: 'world',
  mapSource: geoUrl,
};

export default RegiondataWidget;
