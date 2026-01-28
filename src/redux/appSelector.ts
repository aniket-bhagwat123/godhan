import { createSelector } from 'reselect';
import type { RootState } from './store';

// Input selectors
const selectAuth = (state: RootState) => state.auth;
const selectCategory = (state: RootState) => state.category;
const selectProduct = (state: RootState) => state.product;
const selectCustomer = (state: RootState) => state.customer;
const selectLanguage = (state: RootState) => state.language;
const selectTranslations = (state: RootState) => state.translations;
const setOrders = (state: RootState) => state.orders;
const setServices = (state: RootState) => state.services;
const setHelperCategories = (state: RootState) => state.helperCategories;
const setUsers = (state: RootState) => state.users;
const setFarms = (state: RootState) => state.farms;
const setDiaries = (state: RootState) => state.diaries;
const setCattle = (state: RootState) => state.cattle;
const setIncomeExpenseCategories = (state: RootState) => state.IncomeExpenseCategory;
const setcattleBreeds = (state: RootState) => state.cattleBreeds;
const setAppVersions = (state: RootState) => state.appVersions;
const setAdminUsers = (state: RootState) => state.adminUsers;
const setVendorUsers = (state: RootState) => state.vendorUsers;
const setPostReport = (state: RootState) => state.postReport;
const setPosts = (state: RootState) => state.posts;

// Memoized selector combining both slices
export const selectAppState = createSelector(
  [
    selectAuth,
    selectCategory,
    selectProduct,
    selectCustomer,
    selectLanguage,
    selectTranslations,
    setOrders,
    setServices,
    setHelperCategories,
    setUsers,
    setFarms,
    setDiaries,
    setCattle,
    setIncomeExpenseCategories,
    setcattleBreeds,
    setAppVersions,
    setAdminUsers,
    setVendorUsers,
    setPostReport,
    setPosts,
  ], // ✅ array of input selectors
  (
    auth,
    category,
    product,
    customer,
    language,
    translations,
    orders,
    services,
    helperCategories,
    users,
    farms,
    diaries,
    cattle,
    incomeExpenseCategories,
    breeds,
    appVersions,
    adminUsers,
    vendorUsers,
    postReport,
    posts
  ) => ({
    limit: auth.limit,
    accessToken: auth.accessToken,
    user: auth.userData?.user,
    timer: auth.timer,
    category: category.category,
    product: product.product,
    customer: customer.customer,
    languages: language.languages,
    languagesAll: language.languagesAll,
    translations: translations.translations,
    orders: orders.orders,
    services: services.services,
    helperCategories: helperCategories.helperCategories,
    users: users.users,
    farms: farms.farms,
    diaries: diaries.diaries,
    cattle: cattle.cattle,
    incomeExpenseCategories: incomeExpenseCategories.categories,
    breeds: breeds.breeds,
    appVersions: appVersions.appVersions,
    adminUsers: adminUsers.adminUsers,
    vendorUsers: vendorUsers.vendorUsers,
    serviceRequests: vendorUsers.serviceRequests,
    postReport: postReport.postReport,
    posts: posts.posts,
  })
);

// Hook to use in components
import { useSelector } from 'react-redux';

export const useAppSelector = () => useSelector(selectAppState);
