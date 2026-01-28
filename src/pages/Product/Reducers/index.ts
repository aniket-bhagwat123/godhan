import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, ProductState } from '../utils/types';

const initialState: InitialState = {
  product: {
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
  name: 'product',
  initialState,
  reducers: {
    setProduct: (state, action: PayloadAction<ProductState>) => {
      state.product = action.payload;
    },
  },
});

export const { setProduct } = commonSlice.actions;

export default commonSlice.reducer;
