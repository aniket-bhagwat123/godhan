import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../redux/appSelector';
import { CommonImages, PrivateRoutesLinks, PublicRoutesLinks } from '../utils/static';
import { useDispatch } from 'react-redux';
import { logout } from '../pages/Login/Reducers/authSlice';
import { toast } from 'react-toastify';
import { persistor } from '../redux/store';
import { openAlertDialog } from './permissionModal';
import { CircleUser, Crown, User, UserStar } from 'lucide-react';

const Header: React.FC = () => {
  const location = useLocation().pathname?.split('/')[1];
  const { user } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // logout user
  const LogoutUser = () => {
    const { promise, close } = openAlertDialog({
      title: 'Logout',
      description: 'Are you sure you want to logout?',
      confirmText: 'Yes, Logout',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes, Logout') {
        localStorage.clear();
        dispatch(logout());
        persistor.purge();
        navigate(PublicRoutesLinks.LOGIN);
        toast.success('Logout Successfully');
        close();
      }
    });
  };

  return (
    <header className="float-left w-full bg-white p-[10px_20px] border-b-[1px] border-[#E6EFF5]">
      <nav className="container mx-auto flex items-center justify-between">
        <h1 className="capitalize inter-medium text-[15px]">{location?.split('-').join(' ')}</h1>
        <div className="relative flex items-center gap-2">
          {/* User Info */}
          <div className="flex flex-row items-center gap-1">
            <div
              className={`text-xs text-gray-500 capitalize flex flex-row items-center gap-1 mr-1 bg-[#7B2DDB] text-white py-[6px] px-3 rounded-[30px] shadow`}
            >
              {user?.roleName === 'super_admin' ? (
                <Crown className="w-4 h-4" />
              ) : user?.roleName === 'Admin' ? (
                <UserStar className="w-4 h-4" />
              ) : (
                <User className="w-4 h-4" />
              )}

              {user?.roleName?.split('_').join(' ')}
            </div>
            <hr className="w-px h-8 bg-neutral-200 border-neutral-200"></hr>
            <div className="flex flex-row items-center gap-2 ml-1">
              {user?.imageUrl === null || user?.imageUrl === undefined ? (
                <CircleUser className="w-7 h-7" />
              ) : (
                <img src={user?.imageUrl as unknown as string} className="w-7 h-7 rounded-full" />
              )}
              <div className="flex flex-col items-start mr-2">
                <h4 className="text-sm font-semibold capitalize">
                  {user?.fullName || user?.firstName + ' ' + user?.lastName || '-'}
                </h4>
                <p
                  className="text-xs text-[var(--mainBg-color)] capitalize cursor-pointer"
                  onClick={() => navigate(PrivateRoutesLinks.PERSONAL_DETAILS)}
                >
                  View Profile
                </p>
              </div>
            </div>
            <hr className="w-px h-8 bg-neutral-200 border-neutral-200"></hr>
            <button type="button" className="ml-2" title="Logout" onClick={LogoutUser}>
              <div
                className={`w-6 h-6 transition-all duration-200 bg-[var(--mainBg-color)] hover:bg-black`}
                style={{
                  WebkitMaskImage: `url(${CommonImages.icons.logout})`,
                  maskImage: `url(${CommonImages.icons.logout})`,
                  maskRepeat: 'no-repeat',
                  maskSize: 'contain',
                  maskPosition: 'center',
                }}
              ></div>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
