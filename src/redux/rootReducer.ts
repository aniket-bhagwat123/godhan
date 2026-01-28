import { combineReducers, type AnyAction } from 'redux';
import authSlice, { logout } from '../pages/Login/Reducers/authSlice';
import categorySlice from '../pages/Category/Reducers';
import productSlice from '../pages/Product/Reducers';
import customerSlice from '../pages/Customer/Reducers';
import languageSlice from '../pages/Language/Reducers';
import translationsSlice from '../pages/LanguageTranslator/Reducers';
import orderSlice from '../pages/OrderManagement/Reducers';
import servicesSlice from '../pages/Services/Reducers';
import HelperCategorySlice from '../pages/HelperCategory/Reducers';
import UserSlice from '../pages/Users/Reducers';
import FarmsSlice from '../pages/Farm/Reducers';
import Diaries from '../pages/Diary/Reducers';
import Cattle from '../pages/Cattle/Reducers';
import IncomeExpenseCategorySlice from '../pages/IncomeExpenseCategory/Reducers';
import CattleBreedsSlice from '../pages/CattleBreed/Reducers';
import AppVersionsSlice from '../pages/AppVersions/Reducers';
import AdminUsers from '../pages/Admin/Reducers';
import VendorUsers from '../pages/Vendor/Reducers';
import PostReportSlice from '../pages/PostReport/Reducers';
import postsReducer from '../pages/CommunityPosts/Reducers';

const appReducer = combineReducers({
  auth: authSlice,
  category: categorySlice,
  product: productSlice,
  customer: customerSlice,
  language: languageSlice,
  translations: translationsSlice,
  orders: orderSlice,
  services: servicesSlice,
  helperCategories: HelperCategorySlice,
  users: UserSlice,
  farms: FarmsSlice,
  diaries: Diaries,
  cattle: Cattle,
  IncomeExpenseCategory: IncomeExpenseCategorySlice,
  cattleBreeds: CattleBreedsSlice,
  appVersions: AppVersionsSlice,
  adminUsers: AdminUsers,
  vendorUsers: VendorUsers,
  postReport: PostReportSlice,
  posts: postsReducer,
});

// Root reducer that resets state on logout
const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: AnyAction) => {
  if (action.type === logout.type) {
    state = undefined; // reset all slices
  }
  return appReducer(state, action);
};

export default rootReducer;
