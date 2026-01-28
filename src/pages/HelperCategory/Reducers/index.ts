import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { HelperCategoryState, InitialState } from '../utils/types';

const initialState: InitialState = {
  helperCategories: {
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
  name: 'helperCategories',
  initialState,
  reducers: {
    setHelperCategories: (state, action: PayloadAction<HelperCategoryState>) => {
      state.helperCategories = action.payload;
    },
  },
});

export const { setHelperCategories } = commonSlice.actions;

export default commonSlice.reducer;
