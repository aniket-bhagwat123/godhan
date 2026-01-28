import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CustomerState, InitialState } from '../utils/types';

const initialState: InitialState = {
  customer: {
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
  name: 'customer',
  initialState,
  reducers: {
    setCustomer: (state, action: PayloadAction<CustomerState>) => {
      state.customer = action.payload;
    },
  },
});

export const { setCustomer } = commonSlice.actions;

export default commonSlice.reducer;
