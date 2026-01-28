import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, OrdersState } from '../utils/types';
// import { OrdersData } from './dummy';

const initialState: InitialState = {
  orders: {
    list: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalRecords: 20,
    },
  },
};

export const commonSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<OrdersState>) => {
      state.orders = action.payload;
    },
  },
});

export const { setOrders } = commonSlice.actions;

export default commonSlice.reducer;
