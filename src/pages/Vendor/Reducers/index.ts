import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, UsersState } from '../utils/types';

const initialState: InitialState = {
  vendorUsers: {
    list: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalRecords: 0,
    },
  },
  serviceRequests: {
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
  name: 'vendorUsers',
  initialState,
  reducers: {
    setVendorUsers: (state, action: PayloadAction<UsersState>) => {
      state.vendorUsers = action.payload;
    },
    setServiceRequests: (state, action: PayloadAction<UsersState>) => {
      state.serviceRequests = action.payload;
    },
  },
});

export const { setVendorUsers, setServiceRequests } = commonSlice.actions;

export default commonSlice.reducer;
