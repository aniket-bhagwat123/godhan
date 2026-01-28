import React from 'react';
import Select, { type StylesConfig } from 'react-select';

interface Option {
  label: string;
  value: string | number;
}

interface CustomSelectProps {
  options: Option[];
  value: string | number | null | undefined; // ⬅️ allow undefined
  onChange: (value: string | number | null | undefined) => void;
  placeholder?: string;
  height?: number;
  width?: number | string; // ⬅️ ADD THIS
  error?: boolean;
  isDisabled?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select option',
  height = 36,
  width = '100%',
  error = false,
  isDisabled = false,
}) => {
  const selectedOption = options.find((opt) => opt.value === value) || null;

  const customStyles: StylesConfig<Option> = {
    control: (base, state) => ({
      ...base,
      borderRadius: '30px',
      fontSize: '13px',
      minHeight: `${height}px`,
      height: `${height}px`,
      borderColor: error ? '#ef4444' : state.isFocused ? '#3b82f6' : '#F1F1F1',
      boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : error ? '0 0 0 1px #ef4444' : 'none',
      '&:hover': {
        borderColor: error ? '#ef4444' : '#3b82f6',
      },
    }),
    singleValue: (base) => ({
      ...base,
      fontSize: '13px',
      color: '#333',
    }),
    option: (base, state) => ({
      ...base,
      fontSize: '13px',
      backgroundColor: state.isFocused ? '#F1F1F1' : 'white',
      color: '#000',
    }),
    menu: (base) => ({ ...base, zIndex: 9999 }),
    menuPortal: (base) => ({ ...base, zIndex: 999999, pointerEvents: 'auto' }),
  };

  return (
    <div style={{ width }}>
      <Select<Option, false>
        options={options}
        value={selectedOption}
        onChange={(opt) => {
          if (Array.isArray(opt)) {
            onChange(null); // ignore multi-select just in case
          } else {
            onChange(opt?.value ?? null);
          }

          setTimeout(() => document.activeElement?.blur(), 10);
        }}
        isClearable
        closeMenuOnSelect={false}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        styles={customStyles}
        classNamePrefix="react-select"
        placeholder={placeholder}
        isDisabled={isDisabled}
      />
    </div>
  );
};
