import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { initialState, userData } from '../utils/types';

const initialState: initialState = {
  userData: {},
  accessToken: '',
  limit: 20,
  timer: 0,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUserDetails: (state, action: PayloadAction<userData>) => {
      state.userData = action.payload;
    },
    setUpdateProfile: (state, action: PayloadAction<userData>) => {
      state.userData = action.payload;
    },

    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    logout: (state) => {
      state.userData = {} as userData;
      state.accessToken = '';
    },
    setForgotTimer(state, action: PayloadAction<number>) {
      state.timer = action.payload;
    },
    setLimit: (state, action: PayloadAction<number | string>) => {
      state.limit = action.payload;
    },
  },
});

export const { setUserDetails, setAccessToken, logout, setLimit, setUpdateProfile, setForgotTimer } = authSlice.actions;

export default authSlice.reducer;
