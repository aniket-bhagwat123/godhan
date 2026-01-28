import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PostRportState, InitialState } from '../utils/types';

const initialState: InitialState = {
  postReport: {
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
  name: 'postReport',
  initialState,
  reducers: {
    setPostReport: (state, action: PayloadAction<PostRportState>) => {
      state.postReport = action.payload;
    },
  },
});

export const { setPostReport } = commonSlice.actions;

export default commonSlice.reducer;
