import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../../redux/store';
import ReusableForm from '../../Components/ReusableForm';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import { Loginfields } from './utils/formsFields';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setAccessToken, setUserDetails } from './Reducers/authSlice';
import { toast } from 'react-toastify';
import type { LoginApiResponse } from './utils/types';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { removeFields } from '../../utils/removeFields';

const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = (data: Record<string, unknown>) => {
    const filteredData = removeFields(data, ['remember']);
    const email = (filteredData.email as string)?.toLowerCase();
    const Emaildata = { ...filteredData, email };
    CommonApiRequest<LoginApiResponse>('POST', ApiUrls.LOGIN, Emaildata, setLoading, {})
      .then((res) => {
        if (res.status === 200) {
          dispatch(setUserDetails({ user: res.data.user }));
          dispatch(setAccessToken(res.data.accessToken));
          navigate(PrivateRoutesLinks.DASHBOARD);
          toast.success(res.message);
        } else {
          toast.error(res.message || res.data.message);
          setLoading(false);
          dispatch(setUserDetails({}));
          dispatch(setAccessToken(''));
        }
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.message || 'Something went wrong');
      });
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
        <div className="float-none m-auto w-[420px] h-auto bg-white p-[6px] rounded-lg shadow-md !rounded-[25px] !shadow-[7px_10px_39px_0px_rgba(0,0,0,0.23)]">
          <div className="bg-[var(--loginHeader-color)] !rounded-[20px_20px_0px_0px] p-[22px_25px] flex flex-col justify-center items-center mb-[20px]">
            <h3 className="text-[18px] inter-medium mb-[3px] text-[#282F33]">Welcome Back</h3>
            <span className="text-[#867272] text-[15px]">Hey! Good to see you again</span>
          </div>
          <div id="login" className="p-[5px_25px_25px_25px]">
            <ReusableForm fields={Loginfields} onSubmit={handleSubmit} buttonText="Log In" ApiLoading={loading} />
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default Login;
