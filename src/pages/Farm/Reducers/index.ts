import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FarmsState, InitialState } from '../utils/types';

const initialState: InitialState = {
  farms: {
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
  name: 'farms',
  initialState,
  reducers: {
    setFarms: (state, action: PayloadAction<FarmsState>) => {
      state.farms = action.payload;
    },
  },
});

export const { setFarms } = commonSlice.actions;

export default commonSlice.reducer;
