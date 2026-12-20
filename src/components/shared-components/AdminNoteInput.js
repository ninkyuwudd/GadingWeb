import React from 'react';
import { Link } from 'react-router-dom';

import { Tag, Input } from 'antd';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetNoteSuggestions } from 'services/api/note-suggestion';

export const NOTE_MAX_LENGTH = 500;

const toLines = (text) =>
  (text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * Note written when a booking is accepted: tap a suggestion to add or remove
 * it, or type freely. Works as an antd Form.Item control (value / onChange).
 */
const AdminNoteInput = ({ value, onChange, disabled }) => {
  const { data } = useGetNoteSuggestions();
  const suggestions = data?.data_body?.suggestions ?? [];
  const lines = toLines(value);
  const toggle = (label, checked) => {
    const next = checked
      ? [...lines, label]
      : lines.filter((line) => line !== label);
    onChange?.(next.join('\n'));
  };
  return (
    <div>
      {!!suggestions.length && (
        <div style={{ marginBottom: 8 }}>
          {suggestions.map((item) => (
            <Tag.CheckableTag
              key={item.id}
              checked={lines.includes(item.label)}
              style={{ marginBottom: 6, border: '1px solid #BFE0F2' }}
              onChange={(checked) => !disabled && toggle(item.label, checked)}
            >
              {item.label}
            </Tag.CheckableTag>
          ))}
        </div>
      )}
      <Input.TextArea
        rows={4}
        value={value}
        disabled={disabled}
        maxLength={NOTE_MAX_LENGTH}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder="Ketuk saran di atas atau tulis catatan…"
        showCount
      />
      <div style={{ marginTop: 4, fontSize: 12 }}>
        <Link target="_blank" to={`${APP_PREFIX_PATH}/system/note-suggestion`}>
          Kelola saran catatan
        </Link>
      </div>
    </div>
  );
};

export default AdminNoteInput;
