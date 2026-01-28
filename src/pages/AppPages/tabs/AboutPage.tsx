import React from 'react';
import { useForm } from 'react-hook-form';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import CommonScrollbars from '../../../Components/CommonScrollbars';
import { openAlertDialog } from '../../../Components/permissionModal';
import CommonApiRequest from '../../../Components/CommonApiRequest';
import { ApiUrls } from '../utils/apis';
import type { Page, PagesResponse } from '../utils/types';
import { useAppSelector } from '../../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../../redux/store';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../../Components/LogoutUser';

interface FormValues {
  content: string;
}

const AboutPage = (props: { data?: Page; listingApiCalling: () => void }) => {
  const { data, listingApiCalling } = props;
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { content: '<p>Default Terms & Conditions content...</p>' },
  });

  const { accessToken } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [formLoading, setFormLoading] = React.useState(false);
  const quillContent = watch('content');

  React.useEffect(() => {
    register('content', {
      validate: (value) => (value && value.replace(/<(.|\n)*?>/g, '').trim().length > 0) || 'Page Content is required',
    });
  }, [register]);

  React.useEffect(() => {
    const html = (data?.pageContent[0] as { htmlContent: string })?.htmlContent;
    if (html) {
      setValue('content', html, { shouldValidate: true });
      trigger('content');
    }
  }, [setValue, data, trigger]);

  const onSubmit = (data: FormValues) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: 'Are you sure?',
      description: 'You want to add this about us page?',
      confirmText: 'Yes',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes') {
        setPermissionLoading?.(true);
        const filteredData = {
          pages: [
            {
              type: 'about_us',
              pageContent: [
                {
                  htmlContent: data.content,
                },
              ],
            },
          ],
        };

        CommonApiRequest<PagesResponse>('POST', ApiUrls.PAGES, filteredData, setFormLoading, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }).then((res) => {
          if (res.status === 200) {
            toast.success(res.message);
            close();
            listingApiCalling();
          } else if (res.status === 401) {
            LogoutUser(dispatch, navigate, res.message as string);
          } else {
            toast.error(res.message);
            setFormLoading(false);
          }
        });
      }
    });
  };

  return (
    <div className="w-full bg-white">
      <CommonScrollbars style={{ height: 120 }}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Page Content<span className="text-red-500 ml-1">*</span>
            </label>
            <ReactQuill
              theme="snow"
              value={quillContent}
              onChange={(value) => {
                setValue('content', value, { shouldValidate: true });
                trigger('content');
              }}
              className="border min-h-[280px] rounded w-full outline-none border-gray-300"
            />
            {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content.message}</p>}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap"
            >
              {formLoading ? 'Please wait...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </CommonScrollbars>
    </div>
  );
};

export default AboutPage;
