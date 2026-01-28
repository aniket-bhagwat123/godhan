import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import CommonScrollbars from '../../../Components/CommonScrollbars';
import { openAlertDialog } from '../../../Components/permissionModal';
import { ApiUrls } from '../utils/apis';
import CommonApiRequest from '../../../Components/CommonApiRequest';
import { useAppSelector } from '../../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../../../redux/store';
import { useDispatch } from 'react-redux';
import type { Page, PagesResponse } from '../utils/types';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../../Components/LogoutUser';

interface PhoneItem {
  label: string;
  number: string;
}

interface EmailItem {
  label: string;
  email: string;
}

interface AddressItem {
  label: string;
  address: string;
}

interface FormValues {
  contacts: PhoneItem[];
  emails: EmailItem[];
  addresses: AddressItem[];
}

const ContactUsPage = (props: { data?: Page; listingApiCalling: () => void }) => {
  const { data, listingApiCalling } = props;
  const {
    control,
    register,
    trigger,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    mode: 'onChange',
    defaultValues: {
      contacts: [{ label: 'Primary', number: '' }],
      emails: [{ label: 'General Inquiry', email: '' }],
      addresses: [{ label: 'Head Office', address: '' }],
    },
  });

  const { accessToken } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [formLoading, setFormLoading] = React.useState(false);

  React.useEffect(() => {
    if (data) {
      setValue('contacts', (data?.pageContent[0] as unknown as { phoneNumbers: PhoneItem[] }).phoneNumbers);
      setValue('emails', (data?.pageContent[0] as unknown as { emails: EmailItem[] }).emails);
      setValue('addresses', (data?.pageContent[0] as unknown as { addresses: AddressItem[] }).addresses);
    }
  }, [data, setValue]);

  const contactsArray = useFieldArray({ control, name: 'contacts' });
  const emailsArray = useFieldArray({ control, name: 'emails' });
  const addressArray = useFieldArray({ control, name: 'addresses' });

  const onSubmit = (data: FormValues) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: 'Are you sure?',
      description: 'You want to save these contact us details?',
      confirmText: 'Yes',
      cancelText: 'Cancel',
    });

    promise.then((clicked) => {
      if (clicked?.action === 'Yes') {
        setPermissionLoading?.(true);
        const finalPayload = {
          pages: [
            {
              type: 'contact_us',
              pageContent: [
                {
                  phoneNumbers: data.contacts.map((c) => ({
                    label: c.label,
                    number: c.number,
                  })),

                  emails: data.emails.map((e) => ({
                    label: e.label,
                    email: e.email,
                  })),

                  addresses: data.addresses.map((a) => ({
                    label: a.label,
                    address: a.address,
                  })),
                },
              ],
            },
          ],
        };

        CommonApiRequest<PagesResponse>('POST', ApiUrls.PAGES, finalPayload, setFormLoading, {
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
    <div className="float-left w-full bg-white">
      <CommonScrollbars style={{ height: 120 }}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pe-2">
          {/* CONTACT NUMBERS */}
          <div>
            <h3 className="font-medium text-[13px] mb-1">
              Contact Numbers <span className="text-red-500">*</span>
            </h3>

            {contactsArray.fields.map((item, index) => (
              <div key={item.id} className="mb-4">
                <div className="flex gap-2">
                  <input
                    {...register(`contacts.${index}.label`, {
                      required: 'Label is required',
                    })}
                    className="border h-[38px] text-[13px] rounded w-[22.5%] p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                    placeholder="Label (e.g. Primary)"
                  />

                  <input
                    {...register(`contacts.${index}.number`, {
                      required: 'Phone number is required',
                      pattern: {
                        value: /^[6-9]\d{9}$/,
                        message: 'Enter valid 10-digit Indian mobile number',
                      },
                      validate: {
                        noDuplicate: (value) => {
                          const numbers = watch('contacts').map((item) => item.number);
                          const duplicates = numbers.filter((n) => n === value);
                          return duplicates.length > 1 ? 'Duplicate phone number not allowed' : true;
                        },
                      },
                    })}
                    onChange={(e) => {
                      // Allow only numbers and restrict to max 10 digits
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      e.target.value = value;

                      register(`contacts.${index}.number`).onChange(e);
                      trigger(`contacts.${index}.number`);
                    }}
                    maxLength={10}
                    inputMode="numeric"
                    className="border h-[38px] text-[13px] rounded w-[73.2%] p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                    placeholder="Phone number"
                  />

                  {contactsArray.fields.length > 1 && index !== 0 && (
                    <button
                      type="button"
                      onClick={() => contactsArray.remove(index)}
                      className="p-2 bg-red-500 text-white rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {errors.contacts?.[index]?.number && (
                  <p className="text-red-500 text-[12px]">{errors.contacts[index]?.number?.message}</p>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => contactsArray.append({ label: 'New', number: '' })}
              className="text-blue-600 text-[13px] flex items-center gap-1"
            >
              <Plus size={14} /> Add Number
            </button>
          </div>

          <div className="h-[1px] bg-gray-200" />

          {/* EMAILS */}
          <div>
            <h3 className="font-medium text-[13px] mb-1">
              Emails <span className="text-red-500">*</span>
            </h3>

            {emailsArray.fields.map((item, index) => (
              <div key={item.id} className="mb-4">
                <div className="flex gap-2">
                  <input
                    {...register(`emails.${index}.label`, {
                      required: 'Label required',
                    })}
                    className="border h-[38px] text-[13px] rounded w-[22.5%] p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                    placeholder="Label (e.g. Support)"
                  />

                  <input
                    {...register(`emails.${index}.email`, {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Invalid email',
                      },
                      validate: {
                        noDuplicate: (value) => {
                          const emails = watch('emails').map((item) => item.email?.trim().toLowerCase());
                          const duplicates = emails.filter((e) => e === value.trim().toLowerCase());
                          return duplicates.length > 1 ? 'Duplicate email not allowed' : true;
                        },
                      },
                    })}
                    className="border h-[38px] text-[13px] w-[73.2%] rounded p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                    placeholder="Email address"
                  />

                  {emailsArray.fields.length > 1 && index !== 0 && (
                    <button
                      type="button"
                      onClick={() => emailsArray.remove(index)}
                      className="p-2 bg-red-500 text-white rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {errors.emails?.[index]?.email && (
                  <p className="text-red-500 text-[12px]">{errors.emails[index]?.email?.message}</p>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => emailsArray.append({ label: 'New', email: '' })}
              className="text-blue-600 text-[13px] flex items-center gap-1"
            >
              <Plus size={14} /> Add Email
            </button>
          </div>

          <div className="h-[1px] bg-gray-200" />

          {/* ADDRESSES */}
          <div>
            <h3 className="font-medium text-[13px] mb-1">
              Addresses <span className="text-red-500">*</span>
            </h3>

            {addressArray.fields.map((item, index) => (
              <div key={item.id} className="mb-4">
                <div className="flex gap-2">
                  <input
                    {...register(`addresses.${index}.label`, {
                      required: 'Label is required',
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/^\s+/, '');
                      },
                    })}
                    className="border h-[38px] text-[13px] rounded w-[22.5%] p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300"
                    placeholder="Label (e.g. Head Office)"
                  />

                  <textarea
                    {...register(`addresses.${index}.address`, {
                      required: 'Address is required',
                      minLength: { value: 5, message: 'Too short' },
                      maxLength: { value: 200, message: 'Too long' },
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/^\s+/, '');
                      },
                    })}
                    className="border text-[13px] w-[73.2%] rounded p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 h-20"
                    placeholder="Enter address"
                  />

                  {addressArray.fields.length > 1 && index !== 0 && (
                    <button
                      type="button"
                      onClick={() => addressArray.remove(index)}
                      className="p-2 bg-red-500 text-white rounded h-10"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {errors.addresses?.[index]?.address && (
                  <p className="text-red-500 text-[12px]">{errors.addresses[index]?.address?.message}</p>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => addressArray.append({ label: 'New', address: '' })}
              className="text-blue-600 text-[13px] flex items-center gap-1"
            >
              <Plus size={14} /> Add Address
            </button>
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

export default ContactUsPage;
