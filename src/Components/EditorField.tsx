import { Controller } from 'react-hook-form';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import type { Control, FieldError } from 'react-hook-form';
import type { FC } from 'react';

interface EditorFieldProps {
  control: Control;
  field: {
    name: string;
    label: string;
    required?: boolean;
  };
  error?: FieldError;
}

const EditorField: FC<EditorFieldProps> = ({ control, field, error }) => {
  return (
    <div className="flex flex-col form-groups">
      <label className="mb-1 font-medium text-[13px]">
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <Controller
        name={field.name}
        control={control}
        rules={{
          required: field.required ? `${field.label} is required` : false,
        }}
        render={({ field: controllerField }) => (
          <>
            <div
              className={`rounded border ${
                error ? 'border-red-500' : 'border-[var(--color-gray-300)]'
              } overflow-hidden`}
            >
              <ReactQuill
                theme="snow"
                value={controllerField.value || ''}
                onChange={(content, delta, source, editor) => {
                  const plainText = editor.getText().trim();
                  // If editor is empty, set value to an empty string
                  controllerField.onChange(plainText === '' ? '' : content);
                }}
                className="text-[13px] min-h-[120px] border-0"
              />
            </div>

            {error && <p className="text-[13px] text-red-500 mt-1">{error.message?.toString()}</p>}
          </>
        )}
      />
    </div>
  );
};

export default EditorField;
