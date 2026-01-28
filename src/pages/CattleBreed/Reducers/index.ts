import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CattleBreedsState, InitialState } from '../utils/types';

const initialState: InitialState = {
  breeds: {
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
    setBreeds: (state, action: PayloadAction<CattleBreedsState>) => {
      state.breeds = action.payload;
    },
  },
});

export const { setBreeds } = commonSlice.actions;

export default commonSlice.reducer;
