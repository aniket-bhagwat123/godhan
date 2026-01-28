import { Eye, EyeClosed, Tags, LockKeyhole } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import Select, { type StylesConfig } from 'react-select';
import ImageUpload from './ImageUpload';
import TagsInput from './TagsInput';
import MobileInput from './MobileInput';
import EditorField from './EditorField';
import VariantsField from './VariantsField';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import YoutubeMultipleUrlsField from './YoutubeMultipleUrlsField';
import { PublicRoutesLinks } from '../utils/static';

export type Field = {
  name: string;
  label: string;
  type:
    | 'text'
    | 'number'
    | 'number_decimal'
    | 'textarea'
    | 'toggle'
    | 'activeStatus'
    | 'select'
    | 'password'
    | 'email'
    | 'image'
    | 'imageMultiple'
    | 'multiCreate'
    | 'multiCreateWithKey'
    | 'mobile'
    | 'editor'
    | 'radio'
    | 'variants'
    | 'time'
    | 'date'
    | 'number_gst'
    | 'number_shipping_charges'
    | 'url'
    | 'youtubeMultipleUrls'
    | 'Remember_forgot_password';
  required?: boolean;
  options?: { label: string; value: string | number; technicalTags?: Array<string> }[]; // for select
  country?: string;
  isRightColumn?: boolean;
  limit?: number;
  rationType?: 'landscape' | 'portrait';
  maxLength?: number;
};

interface TechnicalTagOption {
  label: string;
  value: string;
}

interface ReusableFormProps<T extends Record<string, unknown> = Record<string, unknown>> {
  fields: Field[];
  onSubmit: (data: Record<string, unknown>) => void;
  defaultValues?: Partial<T>;
  buttonText?: string;
  ApiLoading?: boolean;
  isAllowBackButton?: boolean;
  EditData?: T;
  columnsAllow?: boolean;
  isfullwidth?: boolean;
  isModal?: boolean;
  isAllowCloseModal?: () => void;
  leftsideColumnSettings?: boolean;
}

type FormValues = {
  [key: string]: string | number | boolean | undefined | object | null;
};

const ReusableForm: React.FC<ReusableFormProps> = ({
  fields,
  onSubmit,
  buttonText,
  ApiLoading,
  isAllowBackButton,
  EditData,
  columnsAllow,
  isfullwidth,
  isModal,
  isAllowCloseModal,
  leftsideColumnSettings = false,
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<FormValues>({ defaultValues: EditData as FormValues, mode: 'onSubmit' });
  const location = useLocation();
  const locationurl = location.pathname.split('/')[1]?.includes('edit')
    ? 'edit'
    : location.pathname.split('/')[1]?.includes('add')
      ? 'add'
      : '';

  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [imageUploadLoader, setImageUploadLoader] = useState<boolean>(false);

  const togglePassword = (fieldName: string) => {
    setShowPassword((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  useEffect(() => {
    if (EditData) {
      const updatedEditData = {
        ...(EditData as FormValues),
      };

      fields.forEach((field) => {
        if (field.type === 'select') {
          updatedEditData[field.name] = (EditData as { [field.name]: { _id: string } })?.[field.name]?._id;
        } else if (field.type === 'radio') {
          updatedEditData[field.name] = (EditData as { [field.name]: string })?.[field.name] ? 'yes' : 'no';
        } else if (field.type === 'imageMultiple') {
          const multipleImages = (
            EditData as Record<string, { _id: string; url: string; name: string; title: string; fileUrl: string }[]>
          )[field.name];
          if (Array.isArray(multipleImages)) {
            updatedEditData[field.name] = multipleImages.map((img) => ({
              _id: img._id || '',
              fileUrl: img.fileUrl || img.url || '',
              originalName: img.title || img.name || '',
            }));
          } else {
            updatedEditData[field.name] = [];
          }
        }
      });

      if (
        (EditData?.primaryImageId && EditData?.primaryImageUrl && EditData?.primaryImageTitle) ||
        (EditData?.imageId && EditData?.imageUrl && EditData?.imageTitle)
      ) {
        updatedEditData.profilePic = {
          _id: EditData?.primaryImageId,
          fileUrl: EditData?.primaryImageUrl,
          originalName: EditData?.primaryImageTitle,
        };
      }

      reset(updatedEditData as FormValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [EditData, reset]);

  const customStyles = (customeHeight: string | number): StylesConfig<TechnicalTagOption, false> => ({
    option: (provided) => ({
      ...provided,
      fontSize: '13px', // Adjust the font size as per your requirement
    }),
    control: (provided, state) => ({
      ...provided,
      minHeight: customeHeight,
      height: customeHeight,
      border: state.isFocused ? '1px solid #3b82f6' : '1px solid #d1d5db', // Blue when focused, gray otherwise
      boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : 'none',
      '&:hover': {
        borderColor: '#3b82f6', // Border color on hover
      },
    }),
    valueContainer: (provided) => ({
      ...provided,
      height: customeHeight,
      padding: '0 8px',
    }),
    input: (provided) => ({
      ...provided,
      margin: '0px',
    }),
    indicatorsContainer: (provided) => ({
      ...provided,
      height: customeHeight,
    }),
    placeholder: (provided) => ({
      ...provided,
      fontSize: '13px', // Adjust the font size as per your requirement
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999, // or higher if needed
    }),
  });

  const renderField = (field: Field) => {
    const error = errors[field.name];
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [toggleState, setToggleState] = useState<Record<string, boolean>>({
      shippingCharges: false,
      gst: false,
    });

    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      setTimeout(() => {
        const newState: Record<string, boolean> = { ...toggleState };

        if (EditData?.gst !== null && EditData?.gst !== undefined && (EditData as Record<string, number>)?.gst > 0) {
          newState.gst = true;
        }

        if (
          EditData?.shippingCharges !== null &&
          EditData?.shippingCharges !== undefined &&
          (EditData as Record<string, number>)?.shippingCharges > 0
        ) {
          newState.shippingCharges = true;
        }

        setToggleState(newState);
      }, 500);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setToggleState, EditData]);

    const inputClass =
      'border h-[38px] text-[13px] rounded w-full p-3 outline-none ' +
      (error ? 'border-red-500 focus:ring-red-300' : 'border-gray-300') +
      ' focus:ring focus:ring-blue-300';

    switch (field.type) {
      case 'text':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type={field.type}
              placeholder={'Enter ' + field.label}
              {...register(field.name, {
                required: field.required ? `${field.label} is required` : false,
                onChange: (e) => {
                  e.target.value = e.target.value.replace(/^\s+/, '');
                },
              })}
              className={inputClass}
            />
            {error && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {error.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'number':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type={field.type}
              onWheel={(e) => e.currentTarget.blur()}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                  e.preventDefault(); // ✅ block negative, exponential, and plus signs
                }
              }}
              onInput={(e) => {
                const value = e.currentTarget.value;
                if (Number(value) < 0) {
                  e.currentTarget.value = '0'; // ✅ force non-negative
                }
              }}
              placeholder={'Enter ' + field.label}
              {...register(field.name, { required: field.required ? `${field.label} is required` : false })}
              className={inputClass}
            />
            {error && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {error.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'number_decimal':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type={field.type}
              step="any"
              onWheel={(e) => e.currentTarget.blur()}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                  e.preventDefault(); // ✅ block negative, exponential, and plus signs
                }
              }}
              onInput={(e) => {
                const value = e.currentTarget.value;
                if (Number(value) < 0) {
                  e.currentTarget.value = '0'; // ✅ force non-negative
                }
              }}
              placeholder={'Enter ' + field.label}
              {...register(field.name, {
                required: field.required ? `${field.label} is required` : false,
                onChange: (e) => {
                  e.target.value = e.target.value.replace(/^\s+/, '');
                },
              })}
              className={inputClass}
            />
            {error && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {error.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'email':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="text"
              autoComplete="new-email"
              placeholder={'Enter ' + field.label}
              {...register(field.name, {
                required: field.required ? `${field.label} is required` : false,
                pattern: {
                  value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
                  message: 'Please enter a valid email address',
                },
                onChange: (e) => {
                  e.target.value = e.target.value.replace(/^\s+/, '');
                },
              })}
              className={inputClass}
            />
            {errors[field.name] && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {errors[field.name]?.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'number_gst':
        return (
          <div className="flex flex-col form-groups">
            {/* Toggle */}
            <div className="flex justify-between items-center mb-2">
              <label className="font-medium text-[13px]">{field.label}</label>

              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={toggleState[field.name] || false}
                  onChange={() =>
                    setToggleState((prev) => {
                      const newValue = !prev[field.name];

                      if (!newValue) {
                        setValue(field.name, '');
                      }

                      return {
                        ...prev,
                        [field.name]: newValue,
                      };
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
              </label>
            </div>

            {/* Input */}
            <Controller
              name={field.name}
              control={control}
              rules={{
                required: field.required ? `${field.label} is required` : false,
              }}
              render={({ field: controllerField }) => (
                <>
                  <input
                    type="text"
                    disabled={!toggleState[field.name]}
                    placeholder="Enter GST %"
                    {...controllerField}
                    onChange={(e) => {
                      let val = e.target.value;

                      // STEP 1: Always allow paste into input box
                      val = val.replace(/[^0-9.]/g, '');

                      let [intPart, decPart] = val.split('.');

                      // STEP 2: If pasted large number → analyze first 3 digits
                      if (intPart.length > 3) {
                        const first3 = intPart.substring(0, 3);

                        if (Number(first3) > 100) {
                          // If first 3 digits exceed 100 → clear
                          controllerField.onChange('');
                          return;
                        }

                        if (first3 === '100') {
                          // If first 3 digits = 100 → force value = 100
                          controllerField.onChange('100');
                          return;
                        }

                        // If <100 → keep first 3 digits only
                        intPart = String(Number(first3)); // remove leading zeros
                        val = intPart + (decPart ? '.' + decPart : '');
                      }

                      // STEP 3: Normal typing validation
                      if (intPart && Number(intPart) > 100) {
                        // controllerField.onChange('');
                        return;
                      }

                      if (intPart === '100') {
                        controllerField.onChange('100'); // no decimals allowed
                        return;
                      }

                      // decimals allowed only when <100
                      if (decPart !== undefined) {
                        decPart = decPart.slice(0, 2);
                        val = intPart + '.' + decPart;
                      }

                      controllerField.onChange(val);
                    }}
                    className={inputClass + (!toggleState[field.name] ? ' bg-gray-100 cursor-not-allowed' : '')}
                  />

                  {error && <p className="text-red-500 text-[13px] mt-1">{error.message?.toString()}</p>}
                </>
              )}
            />
          </div>
        );

      case 'number_shipping_charges':
        return (
          <div className="flex flex-col form-groups">
            {/* Toggle */}
            <div className="flex justify-between items-center mb-2">
              <label className="font-medium text-[13px]">{field.label}</label>

              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={toggleState[field.name] || false}
                  onChange={() =>
                    setToggleState((prev) => {
                      const newValue = !prev[field.name];

                      if (!newValue) {
                        setValue(field.name, '');
                      }

                      return {
                        ...prev,
                        [field.name]: newValue,
                      };
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
              </label>
            </div>

            {/* Input */}
            <Controller
              name={field.name}
              control={control}
              rules={{
                required: field.required ? `${field.label} is required` : false,
              }}
              render={({ field: controllerField }) => (
                <>
                  <input
                    type="text"
                    disabled={!toggleState[field.name]}
                    placeholder="Enter Shipping Charges"
                    {...controllerField}
                    onChange={(e) => {
                      let val = e.target.value;

                      // Block invalid characters except numbers & dot
                      if (!/^[0-9.]*$/.test(val)) return;

                      // Allow max 4 digits before decimal
                      if (!val.includes('.')) {
                        val = val.slice(0, 4);
                      } else {
                        const [intPart, decPart] = val.split('.');

                        // Trim integer part to 4 digits
                        const newInt = intPart.slice(0, 4);

                        // Trim decimal part to 2 digits
                        const newDec = (decPart || '').slice(0, 2);

                        val = newInt + (decPart !== undefined ? '.' + newDec : '');
                      }

                      controllerField.onChange(val);
                    }}
                    className={inputClass + (!toggleState[field.name] ? ' bg-gray-100 cursor-not-allowed' : '')}
                  />

                  {error && <p className="text-red-500 text-[13px] mt-1">{error.message?.toString()}</p>}
                </>
              )}
            />
          </div>
        );

      case 'password':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="relative">
              <input
                type={showPassword[field.name] ? 'text' : 'password'}
                placeholder={'Enter ' + field.label}
                autoComplete="new-password"
                {...register(field.name, {
                  required: field.required ? `${field.label} is required` : false,
                  onChange: (e) => {
                    e.target.value = e.target.value.replace(/^\s+/, '');
                  },
                })}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => togglePassword(field.name)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 text-sm"
              >
                {showPassword[field.name] ? (
                  <Eye className="h-5 w-5 text-gray-500" />
                ) : (
                  <EyeClosed className="h-5 w-5 text-gray-500" />
                )}
              </button>
            </div>
            {error && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {error.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <textarea
              placeholder={'Enter ' + field.label}
              {...register(field.name, {
                required: field.required ? `${field.label} is required` : false,
                maxLength: {
                  value: Number(field.limit),
                  message: `Maximum 100 characters allowed`,
                },
                onChange: (e) => {
                  const value = e.target.value.replace(/^\s+/, '');
                  if (value.length <= Number(field.limit)) {
                    e.target.value = value; // allow update
                  } else {
                    e.target.value = value.substring(0, Number(field.limit)); // restrict
                  }
                },
              })}
              className={inputClass + ' !h-30 resize-none'}
              maxLength={Number(field.limit)}
            />

            {/* Character Count */}
            <p
              className={`text-right text-[12px] text-gray-500 mt-1 flex items-center justify-${error ? 'between' : 'end'} gap-1`}
            >
              {error && (
                <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                  {error.message?.toString()}
                </p>
              )}
              {watch(field.name)?.length || 0}/{Number(field.limit)}
            </p>
          </div>
        );

      case 'Remember_forgot_password':
        return (
          <div className="flex flex-col form-groups">
            <Controller
              name={field.name}
              control={control}
              defaultValue={false} // initial state
              render={({ field: { onChange, onBlur, name, ref, value } }) => (
                <div className="flex gap-2 items-center justify-end">
                  <label className="relative inline-flex items-center justify-end cursor-pointer gap-2 !hidden">
                    <input
                      type="checkbox"
                      name={name}
                      ref={ref}
                      checked={Boolean(value)}
                      onChange={(e) => onChange(e.target.checked)}
                      onBlur={onBlur}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>

                    <div className="text-[13px] text-[#2C2A27]">{field.label}</div>
                  </label>

                  <Link
                    to={PublicRoutesLinks.FORGOT_PASSWORD}
                    className="flex items-center gap-1 text-[13px] !text-[var(--mainBg-color)]"
                  >
                    <LockKeyhole className="h-4 w-4" /> Forgot password?
                  </Link>
                </div>
              )}
            />
          </div>
        );

      case 'toggle':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">{field.label}</label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={true} // initial state
              render={({ field: { onChange, onBlur, name, ref, value } }) => (
                <div className="flex gap-2 items-center ">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name={name}
                      ref={ref}
                      checked={Boolean(value)}
                      onChange={(e) => onChange(e.target.checked)}
                      onBlur={onBlur}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
                  </label>

                  {value ? (
                    <span className="bg-[var(--seconBg-color)] text-[var(--status-text-color)] text-sm px-2 py-1 rounded-full">
                      Yes
                    </span>
                  ) : (
                    <span className="bg-red-200 text-red-600 text-sm px-2 py-1 rounded-full">No</span>
                  )}
                </div>
              )}
            />
          </div>
        );

      case 'activeStatus':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">{field.label}</label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={true} // initial state
              render={({ field: { onChange, onBlur, name, ref, value } }) => (
                <div className="flex gap-2 items-center ">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name={name}
                      ref={ref}
                      checked={Boolean(value)}
                      onChange={(e) => onChange(e.target.checked)}
                      onBlur={onBlur}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[var(--mainBg-color)] transition-colors duration-300"></div>
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
                  </label>

                  {value ? (
                    <span className="bg-[var(--seconBg-color)] text-[var(--status-text-color)] text-sm px-2 py-1 rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="bg-red-200 text-red-600 text-sm px-2 py-1 rounded-full">In Active</span>
                  )}
                </div>
              )}
            />
          </div>
        );

      case 'select':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <Controller
              name={field.name}
              control={control}
              rules={{ required: field.required ? `${field.label} is required` : false }}
              render={({ field: controllerField, fieldState: { error } }) => {
                const options = field.options?.map((opt) => ({ ...opt, value: String(opt.value) })) || [];
                const selectedOption = options.find((opt) => opt.value === String(controllerField.value)) || null;

                return (
                  <>
                    <Select
                      options={options}
                      value={selectedOption}
                      onChange={(option) => {
                        controllerField.onChange(option ? option.value : ''); // <-- handle clear
                        setTimeout(() => {
                          document.activeElement?.blur(); // force refocus
                        }, 10);
                      }}
                      isClearable
                      closeMenuOnSelect={false}
                      styles={{
                        ...customStyles(37),
                        control: (base, state) => ({
                          ...base,
                          fontSize: '13px',
                          minHeight: '37px',
                          borderColor: error ? '#ef4444' : state.isFocused ? '#3b82f6' : '#d1d5db',
                          boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : error ? '0 0 0 1px #ef4444' : 'none',
                          '&:hover': {
                            borderColor: error ? '#ef4444' : '#3b82f6',
                          },
                        }),
                        singleValue: (base) => ({ ...base, fontSize: '13px', color: '#333' }),
                        option: (base, state) => ({
                          ...base,
                          fontSize: '13px',
                          backgroundColor: state.isFocused ? '#f1f5f9' : 'white',
                          color: '#000',
                        }),
                        menu: (base) => ({ ...base, zIndex: 9999 }),
                        menuPortal: (base) => ({ ...base, zIndex: 999999, pointerEvents: 'auto' }),
                      }}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                      classNamePrefix="react-select"
                      placeholder={`Select ${field.label}`}
                    />
                    {error && <p className="text-red-500 text-[13px] mt-1">{error.message?.toString()}</p>}
                  </>
                );
              }}
            />
          </div>
        );

      case 'multiCreate':
        return (
          <Controller
            name={field.name}
            control={control}
            rules={{ required: field.required ? `${field.label} is required` : false }}
            render={({ field: controllerField }) => (
              <TagsInput
                value={(controllerField.value as unknown as string[]) || []}
                onChange={controllerField.onChange}
                label={field.label}
                required={field.required}
                error={errors[field.name]?.message?.toString()}
              />
            )}
          />
        );

      case 'image':
        return (
          <Controller
            name={field.name}
            control={control}
            rules={{ required: field.required ? `${field.label} is required` : false }}
            render={({ field: controllerField }) => (
              <ImageUpload
                value={controllerField.value instanceof File ? controllerField.value : null} // File for new upload
                EditValue={{
                  _id: EditData?.imageId as string,
                  fileUrl: EditData?.imageUrl as string,
                  originalName: EditData?.imageTitle as string,
                }}
                onChange={controllerField.onChange}
                label={field.label}
                required={field.required}
                error={errors[field.name]?.message?.toString()}
                rationType={field.rationType}
                setImageUploadLoader={setImageUploadLoader}
              />
            )}
          />
        );

      case 'imageMultiple':
        return (
          <Controller
            name={field.name}
            control={control}
            rules={{ required: field.required ? `${field.label} is required` : false }}
            render={({ field: controllerField }) => (
              <ImageUpload
                value={controllerField.value instanceof File ? controllerField.value : null} // File for new upload
                EditValueMultiple={watch(field.name) as { _id: string; originalName: string; fileUrl: string }[]}
                isMultiple
                onChange={controllerField.onChange}
                label={field.label}
                required={field.required}
                error={errors[field.name]?.message?.toString()}
                rationType={field.rationType}
              />
            )}
          />
        );

      case 'multiCreateWithKey':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => {
              const categoryId = watch('categoryId');
              const selectedCategory = fields
                .find((f) => f.name === 'categoryId')
                ?.options?.find((option) => option.value === categoryId) as { technicalTags: string[] } | undefined;

              const technicalTagsOptions: TechnicalTagOption[] =
                selectedCategory?.technicalTags?.map((tag) => ({
                  label: tag,
                  value: (controllerField.value as Record<string, string>)?.[tag] || '',
                })) || [];

              const handleChange = (key: string, val: string) => {
                const updated = { ...((controllerField.value as Record<string, unknown>) || {}), [key]: val };
                controllerField.onChange(updated); // update RHF value directly
              };

              return (
                <div className="border border-gray-300 p-3 rounded">
                  <label className="mb-2 font-bold text-[14px] float-left w-full !mb-2 flex items-center gap-1">
                    <Tags className="w-5 h-5" /> {field.label}{' '}
                    {field.required && <span className="text-red-500 ml-1">*</span>} :
                  </label>
                  <div className={`flex flex-row gap-3 w-[100%]`}>
                    {technicalTagsOptions.length === 0 ? (
                      <p className="text-gray-400 text-sm italic">No tags found to create dynamic fields</p>
                    ) : (
                      technicalTagsOptions.map((elm: { label: string; value: string }, index: number) => (
                        <div key={index} className="flex flex-col w-[32.33%]">
                          <label className="text-sm font-medium mb-1 capitalize">{elm.label}</label>
                          <input
                            type="text"
                            placeholder={`Enter ${elm.label}`}
                            value={elm.value} // <- controlled from RHF
                            onChange={(e) => handleChange(elm.label, e.target.value)}
                            className="border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                            required={field.required}
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            }}
          />
        );

      case 'date':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <Controller
              name={field.name}
              control={control}
              rules={{ required: field.required ? `${field.label} is required` : false }}
              render={({ field: controllerField }) => {
                const value = controllerField.value as string;
                return (
                  <>
                    <DatePicker
                      selected={controllerField.value ? new Date(value) : null}
                      onChange={(date) => controllerField.onChange(date)}
                      placeholderText={'Select ' + field.label}
                      dateFormat="dd-MM-yyyy"
                      className={
                        `border h-[38px] text-[13px] rounded w-full p-3 outline-none ` +
                        (error ? 'border-red-500 focus:ring-red-300' : 'border-gray-300') +
                        ' focus:ring focus:ring-blue-300'
                      }
                    />

                    {error && (
                      <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                        {error.message?.toString()}
                      </p>
                    )}
                  </>
                );
              }}
            />
          </div>
        );

      case 'time':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <Controller
              name={field.name}
              control={control}
              rules={{ required: field.required ? `${field.label} is required` : false }}
              render={({ field: controllerField }) => (
                <>
                  <DatePicker
                    selected={controllerField.value ? new Date(controllerField?.value) : null}
                    onChange={(date) => controllerField.onChange(date)}
                    showTimeSelect
                    showTimeSelectOnly
                    timeIntervals={5}
                    timeCaption="Time"
                    dateFormat="HH:mm"
                    placeholderText={'Select ' + field.label}
                    className={
                      `border h-[38px] text-[13px] rounded w-full p-3 outline-none ` +
                      (error ? 'border-red-500 focus:ring-red-300' : 'border-gray-300') +
                      ' focus:ring focus:ring-blue-300'
                    }
                  />

                  {error && (
                    <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                      {error.message?.toString()}
                    </p>
                  )}
                </>
              )}
            />
          </div>
        );

      case 'mobile':
        return (
          <Controller
            name={field.name}
            control={control}
            defaultValue=""
            rules={{
              required: field.required ? `${field.label} is required` : false,
              validate: (val) => {
                // make sure val is a string
                if (typeof val !== 'string') return `Invalid ${field.country || 'IN'} mobile number`;

                const regex =
                  field.country === 'US'
                    ? /^[2-9]\d{2}[2-9]\d{2}\d{4}$/
                    : field.country === 'UK'
                      ? /^(\+44\s?7\d{3}|\(?07\d{3}\)?)\s?\d{3}\s?\d{3}$/
                      : /^[6-9]\d{9}$/; // default India

                return regex.test(val) || `Invalid ${field.country || 'IN'} mobile number`;
              },
            }}
            render={({ field: controllerField }) => (
              <MobileInput
                value={controllerField.value as string}
                onChange={controllerField.onChange}
                label={field.label}
                required={field.required}
                country={field.country}
                error={errors[field.name]?.message?.toString()}
              />
            )}
          />
        );

      case 'editor':
        return <EditorField control={control} field={field} error={errors[field.name]} />;

      case 'radio':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <Controller
              name={field.name}
              control={control}
              defaultValue="yes" // ✅ default to Yes
              rules={{ required: field.required ? `${field.label} is required` : false }}
              render={({ field: controllerField }) => (
                <div className="flex gap-6 items-center mt-1">
                  {/* ✅ Yes Option */}
                  <label className="flex items-center gap-2 cursor-pointer text-[13px] select-none">
                    <span
                      className={`relative h-5 w-5 flex items-center justify-center rounded-full border-2 transition-all duration-200
                        ${controllerField.value === 'yes' ? 'border-[var(--mainBg-color)]' : 'border-gray-400'}`}
                    >
                      {/* Inner Circle */}
                      {controllerField.value === 'yes' && (
                        <span className="h-2.5 w-2.5 bg-[var(--mainBg-color)] rounded-full"></span>
                      )}
                      <input
                        type="radio"
                        value="yes"
                        checked={controllerField.value === 'yes'}
                        onChange={() => controllerField.onChange('yes')}
                        className="absolute opacity-0 cursor-pointer h-full w-full"
                      />
                    </span>
                    <span
                      className={`font-medium transition-colors duration-200 ${
                        controllerField.value === 'yes' ? 'text-[var(--mainBg-color)]' : 'text-gray-700'
                      }`}
                    >
                      Yes
                    </span>
                  </label>

                  {/* ❌ No Option */}
                  <label className="flex items-center gap-2 cursor-pointer text-[13px] select-none">
                    <span
                      className={`relative h-5 w-5 flex items-center justify-center rounded-full border-2 transition-all duration-200
                        ${controllerField.value === 'no' ? 'border-gray-400' : 'border-gray-400'}`}
                    >
                      {/* Inner Circle */}
                      {controllerField.value === 'no' && <span className="h-2.5 w-2.5 bg-gray-400 rounded-full"></span>}
                      <input
                        type="radio"
                        value="no"
                        checked={controllerField.value === 'no'}
                        onChange={() => controllerField.onChange('no')}
                        className="absolute opacity-0 cursor-pointer h-full w-full"
                      />
                    </span>
                    <span
                      className={`font-medium transition-colors duration-200 ${
                        controllerField.value === 'no' ? 'text-gray-700' : 'text-gray-700'
                      }`}
                    >
                      No
                    </span>
                  </label>
                </div>
              )}
            />
          </div>
        );

      case 'url':
        return (
          <div className="flex flex-col form-groups">
            <label className="mb-1 font-medium text-[13px]">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="text"
              placeholder={'Enter ' + field.label}
              {...register(field.name, {
                required: field.required ? `${field.label} is required` : false,
                pattern: {
                  value: /^(https?:\/\/)([\w.-]+)\.([a-z]{2,})(\/\S*)?$/i,
                  message: 'Please enter a valid URL starting with http:// or https://',
                },
                onChange: (e) => {
                  e.target.value = e.target.value.replace(/^\s+/, '');
                },
              })}
              className={inputClass}
            />

            {error && (
              <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
                {error.message?.toString()}
              </p>
            )}
          </div>
        );

      case 'variants':
        return (
          <VariantsField
            field={field}
            control={control}
            setValue={setValue}
            EditData={EditData}
            required={field.required}
          />
        );

      case 'youtubeMultipleUrls':
        return (
          <YoutubeMultipleUrlsField
            field={field}
            control={control}
            setValue={setValue}
            EditData={EditData}
            required={field.required}
          />
        );

      default:
        return null;
    }
  };

  const isRightSidePanel = fields.filter((field) => field.isRightColumn).length > 0;
  const rightsideFields = fields.filter((field) => field.isRightColumn);
  const leftsideFields = fields.filter((field) => !field.isRightColumn);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full flex flex-col">
      <div
        className={
          isfullwidth
            ? 'float-left w-full flex flex-col gap-2 justify-end'
            : `float-left flex ${columnsAllow === true ? 'w-full flex-row flex-wrap gap-3' : columnsAllow === false ? 'w-1/2 m-auto flex-col gap-2 justify-end' : '!w-full flex-col gap-3'}`
        }
      >
        {isRightSidePanel ? (
          <div className="float-left w-full flex gap-4">
            <div className={`w-[65%] ${leftsideColumnSettings ? 'grid grid-cols-2 gap-x-[18px]' : ''}`}>
              {leftsideFields.map((field) => {
                if (field.type === 'multiCreateWithKey') {
                  return (
                    <div className="flex flex-col w-[100%] mb-2" key={field.name}>
                      {renderField(field)}
                    </div>
                  );
                } else if (field.name === 'shippingCharges' || field.name === 'gst') {
                  return (
                    <div
                      className={`flex flex-col float-left w-[50%] mb-2 ${field.name === 'gst' ? 'pr-2' : 'pl-2'}`}
                      key={field.name}
                    >
                      {renderField(field)}
                    </div>
                  );
                } else if (field.name === 'skuCode' || field.name === 'hsnCode') {
                  return (
                    <div
                      className={`flex flex-col float-left w-[50%] mb-2 ${field.name === 'skuCode' ? 'pr-2' : 'pl-2'}`}
                      key={field.name}
                    >
                      {renderField(field)}
                    </div>
                  );
                } else {
                  return (
                    <div className="flex flex-col w-full mb-2" key={field.name}>
                      {renderField(field)}
                    </div>
                  );
                }
              })}
            </div>
            <div className="w-[35%]">
              {rightsideFields.map((field) => {
                return (
                  <div className="flex flex-col w-[100%] mb-2" key={field.name}>
                    {renderField(field)}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {leftsideFields.map((field) => {
              if (field.isRightColumn) {
                return (
                  <div className={columnsAllow ? 'flex flex-col w-[100%]' : 'flex flex-col w-full'} key={field.name}>
                    {renderField(field)}
                  </div>
                );
              } else {
                if (field.type === 'multiCreateWithKey') {
                  return (
                    <div className={columnsAllow ? 'flex flex-col w-[100%]' : 'flex flex-col w-full'} key={field.name}>
                      {renderField(field)}
                    </div>
                  );
                } else {
                  return (
                    <div
                      className={columnsAllow ? 'flex flex-col w-[32.33%]' : 'flex flex-col w-full'}
                      key={field.name}
                    >
                      {renderField(field)}
                    </div>
                  );
                }
              }
            })}
          </>
        )}
      </div>
      <div
        id="footer-buttons"
        className={`float-left ${columnsAllow === true ? 'w-full' : columnsAllow === false ? 'w-1/2 m-auto float-none' : '!w-full'} flex justify-end gap-2`}
      >
        {isAllowBackButton && (
          <>
            {isModal ? (
              <button
                type="button"
                onClick={isAllowCloseModal}
                className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
              >
                Cancel
              </button>
            )}
          </>
        )}
        <button
          type="submit"
          disabled={ApiLoading || imageUploadLoader}
          className={`px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap ${buttonText === 'Sign In' ? 'w-full' : ''}`}
        >
          {ApiLoading || imageUploadLoader ? 'Please Wait...' : `${locationurl + ' ' + buttonText}`}
        </button>
      </div>
    </form>
  );
};

export default ReusableForm;
