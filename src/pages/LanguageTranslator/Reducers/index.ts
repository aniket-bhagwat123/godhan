import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, TranslationState } from '../utils/types';

const initialState: InitialState = {
  translations: {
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
  name: 'translations',
  initialState,
  reducers: {
    setTranslations: (state, action: PayloadAction<TranslationState>) => {
      state.translations = action.payload;
    },
  },
});

export const { setTranslations } = commonSlice.actions;

export default commonSlice.reducer;
