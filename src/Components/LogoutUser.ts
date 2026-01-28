import { toast } from 'react-toastify';
import { logout } from '../pages/Login/Reducers/authSlice';
import { persistor, type AppDispatch } from '../redux/store';
import { PublicRoutesLinks } from '../utils/static';
import type { NavigateFunction } from 'react-router-dom';

export const LogoutUser = (dispatch: AppDispatch, navigate: NavigateFunction, message: string) => {
  localStorage.clear();
  dispatch(logout());
  persistor.purge();
  navigate(PublicRoutesLinks.LOGIN);
  toast.error(message);
};
