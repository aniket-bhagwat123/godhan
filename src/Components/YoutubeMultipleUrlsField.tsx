import React, { useEffect } from 'react';
import { Controller, useFieldArray, useWatch, type Control } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';

export interface YoutubeItem {
  title: string;
  url: string;
}

export type FormValues = {
  [key: string]: YoutubeItem[];
};

interface YoutubeMultipleUrlsFieldProps {
  field: {
    name: string;
    label: string;
    required?: boolean;
  };
  control: Control<FormValues>;
  required?: boolean;
}

const urlRegex = /^(https?:\/\/)(www\.)?(youtube\.com|youtu\.be)\/.+$/i;

const YoutubeMultipleUrlsField: React.FC<YoutubeMultipleUrlsFieldProps> = ({ field, control, required }) => {
  const { fields, append, remove } = useFieldArray<FormValues>({
    control,
    name: field.name,
  });

  const values = useWatch({
    control,
    name: field.name,
  });

  useEffect(() => {
    if (fields.length === 0) {
      append({ title: '', url: '' }, { shouldFocus: false });
    }
  }, [fields, append]);

  return (
    <div className="border border-gray-300 p-3 rounded bg-[#F3F4F7] mt-2 mb-3">
      <div className="mb-2 font-bold text-[14px] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => append({ title: '', url: '' }, { shouldFocus: false })}
            className="p-[2px] rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center w-5 h-5"
          >
            <Plus size={14} />
          </button>

          <label>
            {field.label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        </div>
      </div>
      <Controller
        control={control}
        name={field.name}
        rules={{
          validate: (value) => {
            if (!required) return true;

            if (!value || value.length === 0) {
              return 'At least one YouTube video is required';
            }

            const hasValid = value.some((item) => item?.title?.trim() && item?.url && urlRegex.test(item.url));

            if (!hasValid) {
              return 'Please add at least one valid YouTube title and URL';
            }

            return true;
          },
        }}
        render={({ fieldState }) => (
          <>{fieldState.error && <p className="text-red-500 text-[13px] mb-2">{fieldState.error.message}</p>}</>
        )}
      />

      {fields.map((item, index) => (
        <div key={item.id} className="flex gap-3 items-start mb-3 w-full">
          <Controller
            control={control}
            name={`${field.name}.${index}.title`}
            rules={{
              required: required ? 'Title is required' : false,
              validate: (value) => {
                if (required) return true;
                if (!value?.trim() && values?.[index]?.url?.trim()) {
                  return 'Title is required';
                }

                return true;
              },
            }}
            render={({ field: f, fieldState }) => (
              <div className="flex flex-col w-[30%]">
                <input
                  {...f}
                  type="text"
                  placeholder="Enter Title"
                  className={`border w-full rounded p-3 py-1 text-[13px] h-[38px] bg-white ${
                    fieldState.error ? 'border-red-500' : 'border-gray-300'
                  }`}
                  onChange={(e) => {
                    const value = e.target.value.replace(/^\s+/, '');
                    f.onChange(value);
                  }}
                />
                {fieldState.error && <p className="text-red-500 text-[13px] mt-1">{fieldState.error.message}</p>}
              </div>
            )}
          />

          <Controller
            control={control}
            name={`${field.name}.${index}.url`}
            rules={{
              validate: (value) => {
                const title = values?.[index]?.title?.trim();

                if (title && !value?.trim()) {
                  return 'YouTube URL is required';
                }

                if (value?.trim() && !urlRegex.test(value)) {
                  return 'Enter a valid YouTube URL';
                }

                return true;
              },
            }}
            render={({ field: f, fieldState }) => {
              const isValid = !!f.value && urlRegex.test(f.value);

              return (
                <div className="flex flex-col w-[70%] relative">
                  <input
                    {...f}
                    type="text"
                    placeholder="Enter YouTube URL"
                    className={`border w-full rounded p-3 py-1 text-[13px] h-[38px] bg-white ${
                      fieldState.error ? 'border-red-500' : isValid ? 'border-green-500' : 'border-gray-300'
                    }`}
                    onChange={(e) => {
                      const value = e.target.value.replace(/^\s+/, '');
                      f.onChange(value);
                    }}
                  />

                  {isValid && !fieldState.error && (
                    <span className="absolute right-3 top-[10px] text-green-600">✔</span>
                  )}

                  {fieldState.error && <p className="text-red-500 text-[13px] mt-1">{fieldState.error.message}</p>}
                </div>
              );
            }}
          />

          <button
            type="button"
            onClick={() => remove(index)}
            disabled={index === 0}
            className={`${index === 0 ? '!opacity-0 !cursor-auto' : ''} mt-[6px] text-red-500 hover:text-red-600 disabled:opacity-40`}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default YoutubeMultipleUrlsField;
