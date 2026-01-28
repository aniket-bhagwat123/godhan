import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { useAppSelector } from './redux/appSelector';
import { PrivateRoutesLinks, PublicRoutesLinks } from './utils/static';
import PrivateLayout from './utils/PrivateLayout';
import Category from './pages/Category';
import Product from './pages/Product';
import ProductForm from './pages/Product/Form';
import Customer from './pages/Customer';
import Language from './pages/Language';
import LanguageTranslator from './pages/LanguageTranslator';
import LanguageTranslatorForm from './pages/LanguageTranslator/Form';
import OrderManagement from './pages/OrderManagement';
import OrderDetails from './pages/OrderManagement/OrderDetails';
import Services from './pages/Services';
import HelperCategory from './pages/HelperCategory';
import Users from './pages/Users';
import Farm from './pages/Farm';
import Diary from './pages/Diary';
import Cattle from './pages/Cattle';
import CattleForm from './pages/Cattle/Form';
import IncomeExpenseCategory from './pages/IncomeExpenseCategory';
import CattleBreed from './pages/CattleBreed';
import UserDetails from './pages/Users/UserDetails';
import AppPages from './pages/AppPages';
import PersonalDetails from './pages/PersonalDetails';
import AppVersions from './pages/AppVersions';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminUsers from './pages/Admin';
import CommunityPosts from './pages/CommunityPosts';
import CommunityPostDetails from './pages/CommunityPosts/CommunityPostDetails';
import VendorUsers from './pages/Vendor';
import PostReport from './pages/PostReport';
import VendorDetails from './pages/Vendor/VendorDetails';
import PrivacyPolicy from './Components/static/privacy';
import DeleteAccount from './Components/static/delete';

// Private route wrapper using Redux auth state
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { accessToken } = useAppSelector();
  return accessToken ? <PrivateLayout>{children}</PrivateLayout> : <Navigate to={PublicRoutesLinks.LOGIN} replace />;
};

// Public route wrapper — redirects authenticated users to dashboard
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { accessToken } = useAppSelector();

  const pathname = window.location.pathname;
  const allowPublic = [
    PublicRoutesLinks.FORGOT_PASSWORD,
    PublicRoutesLinks.RESET_PASSWORD,
    PublicRoutesLinks.PRIVACY_POLICY,
    PublicRoutesLinks.DELETE_ACCOUNT,
  ];

  const isAllowedPath = allowPublic.some((p) => pathname.startsWith(p));

  if (accessToken && !isAllowedPath) {
    return <Navigate to={PrivateRoutesLinks.DASHBOARD} replace />;
  }

  return children;
};

const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path={PublicRoutesLinks.LOGIN}
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path={PublicRoutesLinks.FORGOT_PASSWORD}
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />
        <Route
          path={PublicRoutesLinks.RESET_PASSWORD}
          element={
            <PublicRoute>
              <ResetPassword />
            </PublicRoute>
          }
        />
        <Route
          path={PublicRoutesLinks.PRIVACY_POLICY}
          element={
            <PublicRoute>
              <PrivacyPolicy />
            </PublicRoute>
          }
        />
        <Route
          path={PublicRoutesLinks.DELETE_ACCOUNT}
          element={
            <PublicRoute>
              <DeleteAccount />
            </PublicRoute>
          }
        />
        {/* Protected Route */}
        <Route
          path={PrivateRoutesLinks.DASHBOARD}
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.USERS}
          element={
            <PrivateRoute>
              <Users />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.USERS_DETAILS + '/:id'}
          element={
            <PrivateRoute>
              <UserDetails />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.CATEGORY}
          element={
            <PrivateRoute>
              <Category />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.PRODUCT}
          element={
            <PrivateRoute>
              <Product />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ADD_PRODUCT}
          element={
            <PrivateRoute>
              <ProductForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.EDIT_PRODUCT + '/:id'}
          element={
            <PrivateRoute>
              <ProductForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.CUSTOMER}
          element={
            <PrivateRoute>
              <Customer />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.LANGUAGE}
          element={
            <PrivateRoute>
              <Language />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.LANGUAGE_TRANSLATOR}
          element={
            <PrivateRoute>
              <LanguageTranslator />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ADD_LANGUAGE_TRANSLATOR}
          element={
            <PrivateRoute>
              <LanguageTranslatorForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.EDIT_LANGUAGE_TRANSLATOR + '/:id'}
          element={
            <PrivateRoute>
              <LanguageTranslatorForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ORDER_MANAGEMENT}
          element={
            <PrivateRoute>
              <OrderManagement />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ORDER_DETAILS + '/:id'}
          element={
            <PrivateRoute>
              <OrderDetails />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.SERVICE_LIST}
          element={
            <PrivateRoute>
              <Services />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.HELPER_CATEGORY}
          element={
            <PrivateRoute>
              <HelperCategory />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.FARM}
          element={
            <PrivateRoute>
              <Farm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.DIARIES}
          element={
            <PrivateRoute>
              <Diary />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.CATTLE}
          element={
            <PrivateRoute>
              <Cattle />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ADD_CATTLE}
          element={
            <PrivateRoute>
              <CattleForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.EDIT_CATTLE + '/:id'}
          element={
            <PrivateRoute>
              <CattleForm />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.INCOME_EXPENSE_CATEGORY}
          element={
            <PrivateRoute>
              <IncomeExpenseCategory />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.CATTLE_BREEDS}
          element={
            <PrivateRoute>
              <CattleBreed />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.APP_PAGES}
          element={
            <PrivateRoute>
              <AppPages />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.PERSONAL_DETAILS}
          element={
            <PrivateRoute>
              <PersonalDetails />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.APP_VERSION}
          element={
            <PrivateRoute>
              <AppVersions />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.ADMIN_MANAGEMENT}
          element={
            <PrivateRoute>
              <AdminUsers />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.VENDORS}
          element={
            <PrivateRoute>
              <VendorUsers />
            </PrivateRoute>
          }
        />

        <Route
          path={PrivateRoutesLinks.VENDORS_DETAILS + '/:id'}
          element={
            <PrivateRoute>
              <VendorDetails />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.COMMUNITY_POST}
          element={
            <PrivateRoute>
              <CommunityPosts />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.COMMUNITY_POST_DETAILS + '/:id'}
          element={
            <PrivateRoute>
              <CommunityPostDetails />
            </PrivateRoute>
          }
        />
        <Route
          path={PrivateRoutesLinks.POST_REPORT}
          element={
            <PrivateRoute>
              <PostReport />
            </PrivateRoute>
          }
        />
        {/* Redirect any unknown route to login */}
        <Route path="*" element={<Navigate to={PublicRoutesLinks.LOGIN} replace />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
