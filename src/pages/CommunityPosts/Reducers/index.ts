import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InitialState, PostListData } from '../utils/types';

const initialState: InitialState = {
  posts: {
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
  name: 'posts',
  initialState,
  reducers: {
    setPosts: (state, action: PayloadAction<PostListData>) => {
      state.posts = action.payload;
    },
  },
});

export const { setPosts } = commonSlice.actions;

export default commonSlice.reducer;
