import React, { useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import type { ResetFormInputs } from '../../utils/types';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { CommonImages, PublicRoutesLinks } from '../../utils/static';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { toast } from 'react-toastify';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { ApiUrls } from './utils/apis';
import { decryptData } from '../../Components/crypto';
import { useAppSelector } from '../../redux/appSelector';
import type { AppDispatch } from '../../redux/store';
import { useDispatch } from 'react-redux';
import { setForgotTimer } from '../Login/Reducers/authSlice';

const ResetPassword: React.FC = () => {
  const { search } = useLocation();
  const { timer } = useAppSelector();
  const dispatch = useDispatch<AppDispatch>();
  const params = new URLSearchParams(search);
  const encryptedToken = params.get('token');
  const encryptedEmail = params.get('email');
  const token = encryptedToken ? decryptData(encryptedToken) : '';
  const email = encryptedEmail ? decryptData(encryptedEmail) : '';
  const [loading, setLoading] = React.useState<boolean>(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetFormInputs>();
  const [showPassword, setShowPassword] = React.useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState<boolean>(false);

  const password = watch('password');

  // TIMER LOGIC
  useEffect(() => {
    if (timer <= 0) return;

    const id = setInterval(() => {
      dispatch(setForgotTimer(timer - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [timer, dispatch]);

  const formatTimer = () => {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  useEffect(() => {
    if (timer === 0) {
      toast.error('Time expired. Please resend the code above.');
      navigate(PublicRoutesLinks.FORGOT_PASSWORD);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer]);

  const onSubmit: SubmitHandler<ResetFormInputs> = (data) => {
    CommonApiRequest(
      'POST',
      `${ApiUrls.RESET_PASSWORD}`,
      {
        newPassword: data.password,
        confirmPassword: data.confirmPassword,
        otp: token,
        email: email,
      },
      setLoading,
      {}
    )
      .then((res) => {
        if (res.status === 200) {
          toast.success(res.message);
          dispatch(setForgotTimer(-1));
          navigate(PublicRoutesLinks.LOGIN);
        } else {
          // navigate(PublicRoutesLinks.FORGOT_PASSWORD);
          toast.error(res.message || (res.data as { message: string }).message);
        }
      })
      .catch((err) => {
        toast.error(err?.message || 'Something went wrong');
      })
      .finally(() => setLoading(false));
  };

  return (
    <div
      className="float-left w-full !h-[100vh] flex flex-col justify-start items-center bg-[var(--mainBg-color] bg-no-repeat bg-[length:cover] fixed bg-top !bg-bottom bg-center"
      style={{ backgroundImage: `url(${CommonImages.images.LOGIN_BACKGROUND})` }}
    >
      <CommonScrollbars customStyle={{ height: '100vh' }}>
        <div className="logo_header flex flex-col justify-center items-center mt-[40px] mb-[20px] gap-[8px]">
          <img src={CommonImages.images.LOGO_IMAGE} alt="logo" className="float-left w-[100px]" />
        </div>
        <div className="float-none m-auto table w-[420px] h-auto bg-white p-[6px] rounded-lg shadow-md !rounded-[25px] !shadow-[7px_10px_39px_0px_rgba(0,0,0,0.23)]">
          <div className="float-left w-full h-auto">
            <div className="bg-[var(--loginHeader-color)] !rounded-[20px_20px_0px_0px] p-[22px_25px] flex flex-col justify-center items-center mb-[20px] text-center">
              <h3 className="text-[18px] inter-medium mb-[3px] text-[#282F33]">Reset Password</h3>
              <span className="text-[#867272] text-[15px]">Please enter your new password below.</span>
            </div>
            <div id="login" className="p-[5px_25px_25px_25px]">
              <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
                {/* TIMER */}
                {timer > 0 && <p className="text-[13px] text-red-500 mb-[10px]">Code expires in {formatTimer()}</p>}
                <div className="mb-2">
                  <label className="mb-1 font-medium text-[13px]">
                    New Password<span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="New Password"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'Password must be at least 6 characters' },
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/^\s+/, '');
                        },
                      })}
                      className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 ${
                        errors.password ? 'border-red-500' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 text-sm"
                    >
                      {showPassword ? (
                        <Eye className="h-5 w-5 text-gray-500" />
                      ) : (
                        <EyeOff className="h-5 w-5 text-gray-500" />
                      )}
                    </button>
                  </div>
                  {errors.password && <p className="text-[13px] text-red-500">{errors.password.message}</p>}
                </div>
                <div className="mb-2">
                  <label className="mb-1 font-medium text-[13px]">
                    Confirm Password<span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm Password"
                      {...register('confirmPassword', {
                        required: 'Confirm password is required',
                        validate: (value) => value === password || 'Passwords do not match',
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/^\s+/, '');
                        },
                      })}
                      className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 ${
                        errors.confirmPassword ? 'border-red-500' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 text-sm"
                    >
                      {showConfirmPassword ? (
                        <Eye className="h-5 w-5 text-gray-500" />
                      ) : (
                        <EyeOff className="h-5 w-5 text-gray-500" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-[13px] text-red-500 mt">{errors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-7 mt-[20px] py-[10.5px] rounded-[6px] flex items-center justify-center text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap  "
                  disabled={loading}
                >
                  <LockKeyhole className="mr-2 h-5 w-5" /> {loading ? 'Please wait...' : 'Reset Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default ResetPassword;
