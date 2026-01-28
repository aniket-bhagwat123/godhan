import * as Dialog from '@radix-ui/react-dialog';
import type { FormModalProps } from '../utils/types';
import ReusableForm from './ReusableForm';
import { X } from 'lucide-react';

const FormModal = (props: FormModalProps) => {
  const { open, title, buttonText, data, onClose, loading, fields, onSubmit } = props;

  const handleSubmit = (data: Record<string, unknown>) => {
    onSubmit(data);
  };

  return (
    <Dialog.Root open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[90%] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[14px] bg-white p-2 pb-4 shadow-lg z-50 form_modal_content">
          <Dialog.Title className="text-[16px] text-[#000] rounded-[14px_14px_0_0] bg-[var(--loginHeader-color)] p-[12px_16px] flex items-center justify-between">
            {title}
            <div
              className="cursor-pointer bg-[var(--mainBg-color)] p-[3px] rounded-full h-6 w-6 flex items-center justify-center"
              onClick={() => onClose()}
            >
              <X color="white" />
            </div>
          </Dialog.Title>
          <div className="mt-2 text-sm text-gray-600">
            <div className="float-left w-full overflow-auto max-h-[calc(100vh-105px)]">
              <ReusableForm
                fields={fields}
                onSubmit={handleSubmit}
                buttonText={buttonText}
                ApiLoading={loading}
                isAllowBackButton
                isModal
                isAllowCloseModal={() => onClose()}
                EditData={data}
                columnsAllow={false}
                isfullwidth
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default FormModal;
