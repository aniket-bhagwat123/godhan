import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AppVersionState, InitialState } from '../utils/types';

const initialState: InitialState = {
  appVersions: {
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
    setAppVersions: (state, action: PayloadAction<AppVersionState>) => {
      state.appVersions = action.payload;
    },
  },
});

export const { setAppVersions } = commonSlice.actions;

export default commonSlice.reducer;
