import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';

interface Option {
  value: string | number;
  label: string;
}

interface MultiSelectProps {
  label: string;
  options: Option[];
  required?: boolean;
  isMulti?: boolean;
  errorMessage?: string;
  // New Layout Props
  className?: string;
  width?: string; // e.g., "320px" or "w-full"
  height?: string; // sets the max-height of the list area
  onChange?: (selected: Option[]) => void;
  isDisabled?: boolean;
  dependencyState?: (selected: Option[]) => void;
}

const CommonSelect: React.FC<MultiSelectProps> = ({
  label,
  options,
  required = false,
  isMulti = true,
  errorMessage = 'Selection required',
  className = '',
  width = '320px',
  height = '300px',
  onChange,
  isDisabled = false,
  dependencyState,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<Option[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option: Option) => {
    let newSelected: Option[];
    if (isMulti) {
      const exists = selected.find((s) => s.value === option.value);
      newSelected = exists ? selected.filter((s) => s.value !== option.value) : [...selected, option];
    } else {
      newSelected = [option];
      setIsOpen(false);
    }
    setSelected(newSelected);
    onChange?.(newSelected);
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected([]);
    onChange?.([]);
    dependencyState?.([]);
  };

  const isSelected = (value: string | number) => selected.some((s) => s.value === value);
  const showError = required && selected.length === 0;

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`} style={{ width }}>
      {/* Selection Trigger */}
      <span className="text-gray-400 font-medium rounded-[4px] absolute left-3 -top-2 bg-white leading-normal px-[5px] text-[12px]">
        {label}
      </span>
      <div
        onClick={() => !isDisabled && setIsOpen(!isOpen)}
        className={`flex items-center justify-between pt-2 pr-2.5 pb-2 pl-[16px]
 bg-white border border-gray-200 rounded-[30px] cursor-pointer ${isDisabled ? '!cursor-not-allowed !bg-gray-100' : ''}`}
      >
        <div className="flex items-center gap-2">
          {selected.length > 0 && (
            <span
              className="rounded-full p-[2px_6px] text-[11px] !leading-[normal] box-border bg-[#f14647] text-[#fff] border border-[#f14647] z-[9]
 text-center"
            >
              {selected.length}
            </span>
          )}
          <span className="text-gray-800 font-semibold truncate">{selected.length === 0 ? `Select` : 'Selected'}</span>
        </div>

        <div className="flex items-center gap-2 text-gray-400 border-l pl-2 ml-1">
          <ChevronDown size={18} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          {selected.length > 0 && (
            <button onClick={clearSelection} className="hover:text-gray-600">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown List */}
      {isOpen && (
        <div className="absolute z-50 w-full max-h-[300px] overflow-y-auto mt-1 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-gray-200 ring-opacity-5">
          <div className="p-1 overflow-y-auto" style={{ maxHeight: height }}>
            {options.map((opt) => (
              <div
                key={opt.value}
                className="flex items-center gap-2 p-[6px_10px] hover:bg-gray-100 rounded-[8px] cursor-pointer group "
                onClick={() => toggleOption(opt)}
              >
                {/* Custom Checkbox UI */}
                <div
                  className={`
                  w-4 h-4 rounded-[4px] border-2 flex items-center justify-center transition-all
                  ${isSelected(opt.value) ? 'bg-[#2b64e3] border-[#2b64e3]' : 'border-gray-200 group-hover:border-gray-300'}
                `}
                >
                  {isSelected(opt.value) && <Check size={12} className="text-white" strokeWidth={4} />}
                </div>

                {/* Pill Label */}
                <span className="rounded-md !text-[13px] font-bold tracking-tight">{opt.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message Tooltip */}
      {showError && (
        <div className="mt-3 bg-[#cb4b4b] text-white text-[13px] font-medium py-1.5 px-4 rounded shadow-lg flex items-center justify-center">
          Error: {errorMessage}
        </div>
      )}
    </div>
  );
};

export default CommonSelect;
