import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DiariesState, InitialState } from '../utils/types';

const initialState: InitialState = {
  diaries: {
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
  name: 'diaries',
  initialState,
  reducers: {
    setDiaries: (state, action: PayloadAction<DiariesState>) => {
      state.diaries = action.payload;
    },
  },
});

export const { setDiaries } = commonSlice.actions;

export default commonSlice.reducer;
