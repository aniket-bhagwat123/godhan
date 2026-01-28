import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from '@radix-ui/react-alert-dialog';
import type { Field } from 'react-hook-form';

type AlertFieldType = 'text' | 'textarea' | 'number';

type AlertFormField = Omit<Field, 'type'> & {
  name: string;
  label: string;
  type?: AlertFieldType;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
};

type AlertDialogOptions = {
  title?: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  fields?: AlertFormField[];
};

type AlertDialogResult = {
  action: string;
  values?: Record<string, string>;
};
type AlertDialogHandle = {
  promise: Promise<AlertDialogResult>; // now resolves to the clicked button text
  close: () => void;
  setPermissionLoading?: (val: boolean) => void;
};

export function openAlertDialog({
  title = 'Are you absolutely sure?',
  description,
  confirmText = 'Continue',
  cancelText = 'Cancel',
  fields = [],
}: AlertDialogOptions): AlertDialogHandle {
  let externalResolve: (val: AlertDialogResult) => void;
  let setLoadingRef!: (val: boolean) => void;

  const promise = new Promise<AlertDialogResult>((resolve) => {
    externalResolve = resolve;
  });

  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  const Modal: React.FC = () => {
    const [open, setOpen] = useState(true);
    const [permissionLoading, setPermissionLoading] = useState(false);
    const [values, setValues] = useState<Record<string, string>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
      setLoadingRef = setPermissionLoading;
    }, []);

    useEffect(() => {
      if (!open) {
        setTimeout(() => {
          root.unmount();
          container.remove();
        }, 300);
      }
    }, [open]);

    const validate = () => {
      const newErrors: Record<string, string> = {};

      fields.forEach((field) => {
        const value = values[field.name] || '';

        if (field.required && !value.trim()) {
          newErrors[field.name] = `${field.label} is required`;
        }

        if (field.maxLength && value.length > field.maxLength) {
          newErrors[field.name] = `${field.label} max ${field.maxLength} characters`;
        }
      });

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleConfirm = () => {
      if (!validate()) return;

      externalResolve({
        action: confirmText,
        values,
      });
    };

    return (
      <AlertDialog
        open={open}
        onOpenChange={(val) => {
          if (!val) {
            setOpen(false);
            externalResolve(cancelText ? { action: cancelText } : { action: 'Cancel' }); // resolve cancel on manual close
            setPermissionLoading?.(false);
          }
        }}
      >
        <AlertDialogPortal>
          <AlertDialogOverlay
            className={`fixed inset-0 z-[999] transition-opacity duration-300 ${
              open ? 'bg-black opacity-70' : 'opacity-0'
            }`}
          />
          <AlertDialogContent
            className={`fixed top-1/2 left-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 
              rounded-[14px] bg-white p-6 shadow-lg z-[1000] transform transition-all duration-300 ${
                open ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
          >
            <div className="mb-4">
              <AlertDialogTitle className="text-lg inter-semibold mb-2 capitalize">{title}</AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-gray-600 mb-2">{description}</AlertDialogDescription>

              {/* Dynamic Form Fields */}
              {fields.map((field) => (
                <div key={field.name} className="mb-3">
                  <label className="text-sm font-medium mb-1 block">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>

                  {field.type === 'textarea' ? (
                    <textarea
                      className="border text-[13px] rounded w-full p-3 outline-none border-gray-300"
                      maxLength={field.maxLength}
                      value={values[field.name] || ''}
                      onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                    />
                  ) : (
                    <input
                      type={field.type || 'text'}
                      className="border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300"
                      maxLength={field.maxLength}
                      value={values[field.name] || ''}
                      onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                    />
                  )}
                  <div className={`flex justify-${errors[field.name] ? 'between' : 'end'} items-center mt-1`}>
                    {errors[field.name] && <p className="text-xs text-red-500">{errors[field.name]}</p>}
                    {field.maxLength && (
                      <p className="text-xs text-gray-500">
                        {values[field.name]?.length || 0} / {field.maxLength}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              {/* Cancel still uses AlertDialogCancel to auto-close */}
              <AlertDialogCancel
                className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
                onClick={() => {
                  setOpen(false);
                  // externalResolve(cancelText);
                  setPermissionLoading?.(false);
                  externalResolve({ action: cancelText });
                }}
              >
                {cancelText}
              </AlertDialogCancel>

              {/* Confirm uses regular button so modal stays open */}
              <button
                className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200"
                onClick={handleConfirm}
                disabled={permissionLoading}
              >
                {permissionLoading ? 'Please Wait...' : confirmText}
              </button>
            </div>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>
    );
  };

  root.render(<Modal />);

  return {
    promise,
    close: () => {
      root.unmount();
      container.remove();
    },
    setPermissionLoading: (val: boolean) => {
      setLoadingRef?.(val);
    },
  };
}
