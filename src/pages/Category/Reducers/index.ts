import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CategoryState, InitialState } from '../utils/types';

const initialState: InitialState = {
  category: {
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
  name: 'category',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<CategoryState>) => {
      state.category = action.payload;
    },
  },
});

export const { setCategory } = commonSlice.actions;

export default commonSlice.reducer;
