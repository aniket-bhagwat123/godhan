import { Plus, Trash2 } from 'lucide-react';
import React, { useRef, useEffect, useState } from 'react';
import { Controller, useWatch, type Control, type UseFormSetValue } from 'react-hook-form';

export interface Field {
  name: string;
  label: string;
  required?: boolean;
}

interface FormValues {
  variants: { size: string; price: string; finalPrice?: string }[];
}

interface VariantsFieldProps {
  field: Field;
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  EditData?: Record<string, unknown>;
}

const VariantsField: React.FC<VariantsFieldProps> = ({ field, control, setValue, EditData }) => {
  const variantsRef = useRef<HTMLDivElement | null>(null);

  // TOGGLE: controls finalPrice visibility
  const [isToggleOn, setIsToggleOn] = useState(false);

  useEffect(() => {
    if (Array.isArray(EditData?.variants)) {
      const isToggleOn = EditData.variants.some((v: { finalPrice?: string }) => !!v.finalPrice);
      setIsToggleOn(isToggleOn);
    }
  }, [EditData, setIsToggleOn]);

  const defaultValue = Array.isArray(EditData?.[field.name])
    ? (EditData?.[field.name] as { size: string; price: string; finalPrice?: string }[])
    : [{ size: '', price: '', finalPrice: '' }];

  const variants = useWatch({
    control,
    name: field.name as keyof FormValues,
    defaultValue,
  }) as { size: string; price: string; finalPrice?: string }[];

  // Clean incomplete rows on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (variantsRef.current && !variantsRef.current.contains(event.target as Node)) {
        const cleaned = variants.filter((v) => v.size && v.price);
        if (cleaned.length !== variants.length) {
          setValue(field.name as keyof FormValues, cleaned.length ? cleaned : [{ size: '', price: '' }]);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variants, setValue, field.name]);

  return (
    <Controller
      name={field.name as keyof FormValues}
      control={control}
      defaultValue={defaultValue}
      rules={{
        validate: (value) => {
          const valid = Array.isArray(value) && value.some((v) => v.size && v.price);

          if (!valid && field.required) {
            return `${field.label} must have at least one valid size and price.`;
          }

          // PRICE SHOULD NOT BE GREATER THAN MRP PRICE
          for (const v of value) {
            if (v.price && v.finalPrice) {
              if (Number(v.price) > Number(v.finalPrice)) {
                return `Final Price cannot be greater than MRP Price.`;
              }
            }
          }

          // finalPrice optional → No validation for it
          return true;
        },
      }}
      render={({ field: controllerField, fieldState }) => {
        const handleAdd = () => controllerField.onChange([...variants, { size: '', price: '', finalPrice: '' }]);

        const handleDelete = (index: number) => controllerField.onChange(variants.filter((_, i) => i !== index));

        const handleChange = (index: number, key: string, value: string) => {
          const updated = variants.map((item, i) => (i === index ? { ...item, [key]: value } : item));
          controllerField.onChange(updated);
        };

        const togglebutton = (e: React.ChangeEvent<HTMLInputElement>) => {
          setIsToggleOn(e.target.checked);

          if (!e.target.checked) {
            controllerField.onChange(
              variants.map((item) => {
                return {
                  ...item,
                  finalPrice: undefined,
                };
              })
            );
          }
        };

        return (
          <div ref={variantsRef} className="border border-gray-300 p-3 rounded bg-[#F3F4F7] mt-2 mb-3">
            <div className="mb-2 font-bold text-[14px] flex justify-between items-center">
              <div className="flex items-center gap-2 justify-end align-center">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="p-[2px] rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center w-5 h-5"
                >
                  <Plus />
                </button>
                <label className="block">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
              </div>

              {/* TOGGLE SWITCH */}
              <div className="flex justify-end mr-2">
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={isToggleOn}
                    onChange={(e) => togglebutton(e)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                  <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
                </label>

                <span className="ml-2 text-sm font-medium">Show Discount</span>
              </div>
            </div>

            <div className="space-y-2">
              {variants.map((variant, index) => (
                <div key={index} className="flex items-start gap-3">
                  {/* SIZE */}
                  <div className="flex-1">
                    {index === 0 && <label className="block text-[13px] mb-1">Name</label>}
                    <input
                      type="text"
                      placeholder="Name (e.g. 100 mm)"
                      value={variant.size}
                      onChange={(e) => {
                        const val = e.target.value.replace(/^\s+/, '');

                        // if (val.startsWith('-')) return;
                        if (val.length > 1 && val.startsWith('0')) return;

                        // Allow only 150 characters
                        if (val.length > 150) return;

                        handleChange(index, 'size', val);
                      }}
                      maxLength={150}
                      className="flex-1 border  w-full rounded p-3 py-1 text-[13px] h-[38px] bg-white border-gray-300"
                    />
                    {/* Character Counter */}
                    <p className="text-[11px] text-gray-500 mt-1 text-right">{variant.size?.length || 0}/150</p>
                  </div>

                  <div className="flex-1">
                    {/* PRICE */}
                    {index === 0 && <label className="block text-[13px] mb-1">Final Price</label>}
                    <input
                      type="text"
                      placeholder="₹ Final Price"
                      value={variant.price}
                      onChange={(e) => {
                        let val = e.target.value;

                        // Allow digits and ONE decimal point
                        val = val.replace(/[^0-9.]/g, '');

                        // Prevent more than one decimal point
                        const parts = val.split('.');
                        if (parts.length > 2) return;

                        // Allow only 2 digits after decimal
                        if (parts[1] && parts[1].length > 2) return;

                        // Block leading zero like "05" but allow "0." or "0.50"
                        if (!val.startsWith('0.') && val.length > 1 && val.startsWith('0')) {
                          val = val.replace(/^0+/, '');
                        }

                        handleChange(index, 'price', val);
                      }}
                      className="flex-1 border  w-full rounded p-3 py-1 text-[13px] h-[38px] bg-white border-gray-300"
                      // disabled={!variant.size}
                    />
                  </div>

                  {/* FINAL PRICE → optional */}
                  {isToggleOn && (
                    <div className="flex-1">
                      {/* PRICE */}
                      {index === 0 && <label className="block text-[13px] mb-1">MRP Price</label>}
                      <input
                        type="text"
                        placeholder="₹ MRP Price"
                        value={variant.finalPrice}
                        onChange={(e) => {
                          let val = e.target.value;

                          // Allow digits and ONE decimal point
                          val = val.replace(/[^0-9.]/g, '');

                          // Prevent more than one decimal point
                          const parts = val.split('.');
                          if (parts.length > 2) return;

                          // Allow only 2 digits after decimal
                          if (parts[1] && parts[1].length > 2) return;

                          // Block leading zero like "05" but allow "0." or "0.50"
                          if (!val.startsWith('0.') && val.length > 1 && val.startsWith('0')) {
                            val = val.replace(/^0+/, '');
                          }

                          handleChange(index, 'finalPrice', val);
                        }}
                        className="flex-1 w-full border rounded p-3 py-1 text-[13px] h-[38px] bg-white border-gray-300"
                        // disabled={!variant.size || !variant.price}
                      />
                    </div>
                  )}

                  {/* DELETE BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleDelete(index)}
                    disabled={index === 0}
                    className={`${index === 0 ? 'mt-[28px] !opacity-0 !cursor-auto' : 'mt-[7px]'} text-red-500 hover:text-red-600 disabled:opacity-40`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {fieldState.error && <p className="text-red-500 text-[12px] mt-2">{fieldState.error.message}</p>}
            {/* {Number(variant.price) > Number(variant.finalPrice) && (
              <p className="text-red-500 text-[12px]">Final Price cannot be greater than MRP.</p>
            )} */}
          </div>
        );
      }}
    />
  );
};

export default VariantsField;
