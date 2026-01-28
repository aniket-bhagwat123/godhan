import React, { useCallback, useEffect } from 'react';
import TermsPage from './tabs/TermsPage';
import PrivacyPage from './tabs/PrivacyPage';
import AboutPage from './tabs/AboutPage';
import ContactUsPage from './tabs/ContactUsPage';
import BannerImage from './tabs/BannerImage';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import type { Page, PagesResponse } from './utils/types';
import { useAppSelector } from '../../redux/appSelector';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

type TabKey = 'terms_and_conditions' | 'privacy_policy' | 'about_us' | 'contact_us' | 'banner_image';

const AppPages: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<TabKey>('terms_and_conditions');
  const [Pages, setPages] = React.useState([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { accessToken } = useAppSelector();

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<PagesResponse>(
      'GET',
      ApiUrls.PAGES,
      {
        // page: 1,
        // limit: 10,
      },
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        const { pages } = res.data as PagesResponse;
        setPages(pages as Page[] as unknown as never[]);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
      }
    });
  }, [dispatch, accessToken, navigate]);

  console.log('loading', loading);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const Terms = Pages?.find((page) => (page as { type: string }).type === 'terms_and_conditions');
  const Privacy = Pages?.find((page) => (page as { type: string }).type === 'privacy_policy');
  const About = Pages?.find((page) => (page as { type: string }).type === 'about_us');
  const Contact = Pages?.find((page) => (page as { type: string }).type === 'contact_us');
  // const Banner = Pages?.find((page) => (page as { type: string }).type === 'banner_image');

  return (
    <div className="float-left w-full bg-white p-[12px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
      {/* 🔥 Tabs */}
      <div className="flex gap-5 mb-4 border-b border-gray-200">
        {['terms_and_conditions', 'privacy_policy', 'about_us', 'contact_us', 'banner_image'].map((tabKey) => (
          <button
            key={tabKey}
            onClick={() => setActiveTab(tabKey as TabKey)}
            className={`px-0 py-3 rounded-t-lg text-sm font-medium ${
              activeTab === tabKey ? 'bg-white border-b-4 border-red-600' : 'text-gray-500'
            }`}
          >
            {tabKey === 'terms_and_conditions'
              ? 'Terms & Conditions'
              : tabKey === 'privacy_policy'
                ? 'Privacy Policy'
                : tabKey === 'about_us'
                  ? 'About Us'
                  : tabKey === 'contact_us'
                    ? 'Contact Us'
                    : 'Banner Image'}
          </button>
        ))}
      </div>

      {/* Render Page Based on Tab */}
      <div className="mt-4">
        {activeTab === 'terms_and_conditions' && <TermsPage data={Terms} listingApiCalling={ListingApiCalling} />}
        {activeTab === 'privacy_policy' && <PrivacyPage data={Privacy} listingApiCalling={ListingApiCalling} />}
        {activeTab === 'about_us' && <AboutPage data={About} listingApiCalling={ListingApiCalling} />}
        {activeTab === 'contact_us' && <ContactUsPage data={Contact} listingApiCalling={ListingApiCalling} />}
        {activeTab === 'banner_image' && <BannerImage />}
      </div>
    </div>
  );
};

export default AppPages;
