import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // localStorage
import rootReducer from './rootReducer';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: [
    'auth',
    'category',
    'product',
    'customer',
    'language',
    'translations',
    'orders',
    'services',
    'helperCategories',
    'users',
    'farms',
    'diaries',
    'cattle',
    'incomeExpenseCategories',
    'breeds',
    'appVersions',
    'adminUsers',
    'vendorUsers',
    'serviceRequests',
    'postReport',
    'posts',
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // required for redux-persist
    }),
});

export const persistor = persistStore(store);

// Types for TypeScript
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
