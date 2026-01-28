import React, { useState, type KeyboardEvent } from 'react';

interface TagsInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

const TagsInput: React.FC<TagsInputProps> = ({ value, onChange, label, required, error }) => {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = input.trim();
      if (trimmed && !value.includes(trimmed)) {
        onChange([...value, trimmed]);
      }
      setInput('');
    }
    if (e.key === 'Backspace' && !input) {
      onChange(value.slice(0, value.length - 1));
    }
  };

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col">
      {label && (
        <label className="mb-1 font-medium text-[14px]">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className={`flex flex-wrap gap-1 border border-gray-300 p-1 rounded h-[38px] ${error && 'border-red-500'}`}>
        {value.map((tag, i) => (
          <div key={i} className="flex items-center bg-blue-100 text-sm text-blue-800 px-2 py-1 rounded">
            <span>{tag}</span>
            <button type="button" onClick={() => removeTag(i)} className="ml-1 text-red-500 font-bold">
              ×
            </button>
          </div>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 outline-none text-sm p-1 min-w-[120px]"
          placeholder="Type and press enter"
        />
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default TagsInput;
