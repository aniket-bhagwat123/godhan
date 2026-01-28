import React, { useState } from 'react';

interface MobileInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
  required?: boolean;
  error?: string;
}

const countryRegex: Record<string, RegExp> = {
  US: /^[2-9]\d{2}[2-9]\d{2}\d{4}$/, // 10 digits US number
  IN: /^[6-9]\d{9}$/, // India 10 digits
  UK: /^(\+44\s?7\d{3}|\(?07\d{3}\)?)\s?\d{3}\s?\d{3}$/, // UK mobile
};

const MobileInput: React.FC<MobileInputProps & { country?: string }> = ({
  value,
  onChange,
  label,
  required,
  error,
  country = 'IN',
}) => {
  const [inputValue, setInputValue] = useState(value || '');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, ''); // allow only digits
    setInputValue(val);
    onChange(val);
  };

  const isValid = countryRegex[country]?.test(inputValue);

  return (
    <div className="flex flex-col">
      <label className="mb-1 font-medium text-[14px]">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type="tel"
        placeholder={`Enter ${label}`}
        value={inputValue}
        onChange={handleChange}
        className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none ${
          error || (!isValid && inputValue.length > 0)
            ? 'border-red-500 focus:ring-red-300'
            : 'border-gray-300 focus:ring focus:ring-blue-300'
        }`}
        maxLength={10}
        inputMode="numeric"
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      {!error && inputValue && !isValid && <p className="text-red-500 text-sm mt-1">Invalid {country} mobile number</p>}
    </div>
  );
};

export default MobileInput;
