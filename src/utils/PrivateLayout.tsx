import React from 'react';
import Sidebar from '../Components/sidebar';
import Header from '../Components/Header';

const PrivateLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="main_container flex justify-between h-[100vh] overflow-hidden">
      <Sidebar />
      <div className="content_wrapper flex flex-col gap-[10px]" style={{ width: 'calc(100% - 230px)' }}>
        <Header />
        <div className="float-left" style={{ height: 'calc(100vh - 80px)', width: 'calc(100% - 20px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default PrivateLayout;
