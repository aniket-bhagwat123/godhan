import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, UsersState } from '../utils/types';

const initialState: InitialState = {
  adminUsers: {
    list: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalRecords: 0,
    },
  },
};

export const commonSlice = createSlice({
  name: 'adminUsers',
  initialState,
  reducers: {
    setAdminUsers: (state, action: PayloadAction<UsersState>) => {
      state.adminUsers = action.payload;
    },
  },
});

export const { setAdminUsers } = commonSlice.actions;

export default commonSlice.reducer;
