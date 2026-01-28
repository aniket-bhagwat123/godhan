import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ServiceState, InitialState } from '../utils/types';

const initialState: InitialState = {
  services: {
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
  name: 'services',
  initialState,
  reducers: {
    setServices: (state, action: PayloadAction<ServiceState>) => {
      state.services = action.payload;
    },
  },
});

export const { setServices } = commonSlice.actions;

export default commonSlice.reducer;
