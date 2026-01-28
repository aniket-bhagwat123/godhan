import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IncomeExpenseCategoryState, InitialState } from '../utils/types';

const initialState: InitialState = {
  categories: {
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
  name: 'incomeExpenseCategories',
  initialState,
  reducers: {
    setIncomeExpenseCategories: (state, action: PayloadAction<IncomeExpenseCategoryState>) => {
      state.categories = action.payload;
    },
  },
});

export const { setIncomeExpenseCategories } = commonSlice.actions;

export default commonSlice.reducer;
