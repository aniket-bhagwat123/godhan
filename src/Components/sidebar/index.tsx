import SubMenu from './subMenu';
import { CommonImages, SidebarLinks } from '../../utils/static';
import CommonScrollbars from '../CommonScrollbars';

const Sidebar = () => {
  return (
    <div className="sidebarWrapper w-[230px] bg-white border-r-[1px] border-[#E6EFF5]">
      {/* Logo */}
      <div className="relative p-[10px_10px_0px] flex items-center justify-center">
        <img src={CommonImages.images.SIDEBAR_LOGO} className="float-left w-[90px]" alt="logo" />
      </div>

      {/* SubMenu */}
      <div className="sidebar">
        <CommonScrollbars style={{ height: 60 }}>
          <SubMenu menuArray={SidebarLinks as []} />
        </CommonScrollbars>
      </div>
    </div>
  );
};

export default Sidebar;
