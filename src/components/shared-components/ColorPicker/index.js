import { SketchPicker } from 'react-color';
import React, { useState, useEffect } from 'react';

import PropTypes from 'prop-types';

const ColorPicker = (props) => {
  const { color = '', colorChange } = props;

  const [visible, setVisible] = useState(false);
  const [pickerColor, setPickerColor] = useState(color);
  const [boxColor, setBoxColor] = useState(color);

  useEffect(() => {
    setBoxColor(color);
    setPickerColor(color);
  }, [color]);

  const onPickerDropdown = () => {
    setVisible(!visible);
  };

  const onColorChange = (value) => {
    const { rgb } = value;
    const rgba = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`;
    setBoxColor(rgba);
    setPickerColor(rgb);
    colorChange(value);
  };

  return (
    <div className="color-picker">
      <div className="color-picker-dropdown">
        <div
          className="color"
          onClick={onPickerDropdown}
          style={{ backgroundColor: boxColor ? boxColor : '#ffffff' }}
        />
      </div>
      {visible && (
        <>
          <div onClick={onPickerDropdown} className="color-picker-backdrop" />
          <SketchPicker color={pickerColor} onChange={onColorChange} />
        </>
      )}
    </div>
  );
};

ColorPicker.propTypes = {
  color: PropTypes.string,
  colorChange: PropTypes.func,
};

export default ColorPicker;
