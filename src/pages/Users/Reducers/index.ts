import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, UsersState } from '../utils/types';

const initialState: InitialState = {
  users: {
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
  name: 'users',
  initialState,
  reducers: {
    setUsers: (state, action: PayloadAction<UsersState>) => {
      state.users = action.payload;
    },
  },
});

export const { setUsers } = commonSlice.actions;

export default commonSlice.reducer;
