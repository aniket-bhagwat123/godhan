import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, LanguageState, ListTypes } from '../utils/types';

const initialState: InitialState = {
  languages: {
    list: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalRecords: 0,
    },
  },
  languagesAll: [],
};

export const commonSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<LanguageState>) => {
      state.languages = action.payload;
    },
    setAllLanguages: (state, action: PayloadAction<ListTypes[]>) => {
      state.languagesAll = action.payload;
    },
  },
});

export const { setLanguage, setAllLanguages } = commonSlice.actions;

export default commonSlice.reducer;
