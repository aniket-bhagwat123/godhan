import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CattleState, InitialState } from '../utils/types';

const initialState: InitialState = {
  cattle: {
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
  name: 'cattle',
  initialState,
  reducers: {
    setCattle: (state, action: PayloadAction<CattleState>) => {
      state.cattle = action.payload;
    },
  },
});

export const { setCattle } = commonSlice.actions;

export default commonSlice.reducer;
