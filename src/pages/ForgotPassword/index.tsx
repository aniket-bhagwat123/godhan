import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CommonImages, PublicRoutesLinks } from '../../utils/static';
import CommonScrollbars from '../../Components/CommonScrollbars';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { toast } from 'react-toastify';
import { setForgotTimer } from '../Login/Reducers/authSlice';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '../../redux/appSelector';
import { ApiUrls } from './utils/apis';
import { LoaderCircle, RectangleEllipsis } from 'lucide-react';
import { encryptData } from '../../Components/crypto';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyLoading, setverifyLoading] = useState(false);
  const { timer } = useAppSelector();
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // EMAIL REGEX
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // TIMER LOGIC
  useEffect(() => {
    if (timer <= 0) return;

    const id = setInterval(() => {
      dispatch(setForgotTimer(timer - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [timer, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(setForgotTimer(-1));
    };
  }, [dispatch]);

  window.onbeforeunload = () => {
    dispatch(setForgotTimer(-1));
  };

  const formatTimer = () => {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // SEND CODE HANDLER
  const handleSendCode = () => {
    if (!email.trim()) {
      setError('Email Id is required');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Enter a valid email id');
      return;
    }

    setError(null);
    setLoading(true);

    CommonApiRequest('POST', ApiUrls.FORGOT_PASSWORD, { emails: [email.toLowerCase()] }, setLoading, {})
      .then((res) => {
        const { message, success } = Object.values(res)[0];
        if (success) {
          toast.success(message);
          dispatch(setForgotTimer(120));
          setShowOtp(true);
        } else {
          toast.error(message || res.message);
        }
      })
      .catch((err) => {
        toast.error(err?.message || 'Something went wrong');
      })
      .finally(() => setLoading(false));
  };

  // VERIFY CODE
  const handleVerify = () => {
    if (!code.trim()) {
      setError('Enter the code');
      return;
    } else if (code.trim().length !== 4) {
      setError('Code must be 4 digits');
      return;
    }

    setError(null);

    const encryptedToken = encryptData(code.trim());
    const encryptedEmail = encryptData(email);

    const resetUrl = `${PublicRoutesLinks.RESET_PASSWORD}?token=${encodeURIComponent(encryptedToken)}&email=${encodeURIComponent(encryptedEmail)}`;

    setverifyLoading(true);

    CommonApiRequest('POST', ApiUrls.VERIFY_EMAIL_OTP, { email: email.toLowerCase(), otp: code }, setverifyLoading, {})
      .then((res) => {
        if (res.status === 200) {
          toast.success(res.message);
          setverifyLoading(false);
          navigate(resetUrl);
        } else {
          setverifyLoading(false);
          toast.error((res.data as { message: string }).message as string);
        }
      })
      .catch((err) => {
        toast.error(err?.message || 'Something went wrong');
      })
      .finally(() => setverifyLoading(false));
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
              <h3 className="text-[18px] inter-medium mb-[3px] text-[#282F33]">Forgot Password ?</h3>
              <span className="text-[#867272] text-[15px]">
                Enter your email id and we’ll send you a code to reset your password
              </span>
            </div>
            <div id="login" className="p-[5px_25px_25px_25px]">
              <div className="space-y-4 w-full flex flex-col">
                {/* EMAIL FIELD + SEND CODE BUTTON */}
                <div className="mb-1">
                  <label className="mb-1 font-medium text-[13px]">
                    Email Id<span className="text-red-500 ml-1">*</span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 ${
                        error ? 'border-red-500 cursor-not-allowed' : loading || timer > 0 ? 'cursor-not-allowed' : ''
                      }`}
                      type="text"
                      placeholder="Enter Email Id"
                      value={email}
                      onChange={(e) => {
                        const value = e.target.value.replace(/^\s+/, '');
                        setEmail(value);

                        // remove error while typing
                        if (error) setError(null);

                        // live email validation
                        if (value && !emailRegex.test(value)) {
                          setError('Enter a valid email id');
                        } else {
                          setError(null);
                        }
                      }}
                      onKeyDown={(e) => {
                        const enter = e.key === 'Enter';
                        if (enter) {
                          handleSendCode();
                        }
                      }}
                      disabled={timer > 0} // disable during countdown
                    />

                    <button
                      className={`flex items-center justify-center !w-[145px] text-[13px] bg-[var(--mainBg-color)] hover:opacity-90 transition-all duration-200 text-white font-bold py-2 px-2 rounded ${
                        loading || timer > 0 ? '!opacity-50 !cursor-not-allowed' : ''
                      }`}
                      onClick={handleSendCode}
                      disabled={loading || timer > 0}
                    >
                      {loading ? (
                        <LoaderCircle className="mr-2 size-6 animate-spin" />
                      ) : (
                        <>{timer > 0 ? 'Send' : 'Send Code'}</>
                      )}
                    </button>
                  </div>
                </div>

                {/* TIMER */}
                {timer > 0 && <p className="text-[13px] text-red-500 mb-[10px]">Code expires in {formatTimer()}</p>}

                {/* OTP FIELD */}
                {showOtp && (
                  <div className="mb-1">
                    <label className="mb-1 font-medium text-[13px]">
                      Enter Code<span className="text-red-500 ml-1">*</span>
                    </label>

                    <input
                      className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 ${
                        error ? 'border-red-500' : ''
                      }`}
                      type="text"
                      placeholder="Enter the 4-digit code"
                      value={code}
                      disabled={timer === 0}
                      onChange={(e) => {
                        const value = e.target.value.replace(/^\s+/, '');
                        setCode(value);
                        if (error) setError(null);
                      }}
                      onKeyDown={(e) => {
                        const enter = e.key === 'Enter';
                        if (enter) {
                          handleVerify();
                        }
                      }}
                    />

                    {timer === 0 && (
                      <p className="text-red-500 text-[13px]">Time expired. Please resend the code above.</p>
                    )}
                  </div>
                )}

                {error && <p className="text-red-500 text-[13px]">{error}</p>}

                {/* VERIFY BUTTON */}
                {showOtp && (
                  <button
                    className={`mt-[10px] px-7 py-[10.5px] rounded-[6px] flex items-center justify-center text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap  ${
                      timer === 0 ? 'opacity-50' : ''
                    }`}
                    onClick={handleVerify}
                    disabled={timer === 0 || verifyLoading}
                  >
                    {verifyLoading ? (
                      <LoaderCircle className="mr-2 size-5 animate-spin" />
                    ) : (
                      <RectangleEllipsis className="mr-2" />
                    )}{' '}
                    Verify & Continue
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default ForgotPassword;
