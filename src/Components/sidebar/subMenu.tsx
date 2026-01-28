import { useAppSelector } from '../../redux/appSelector';
import type { SidebarState } from './types';
import { Link } from 'react-router-dom';

const SubMenu = (props: { menuArray?: SidebarState }) => {
  const { menuArray = [] } = props;
  const { user } = useAppSelector();
  const pathname = '/' + window.location.pathname?.split('/')[1];

  const UpdateRouteWhenAdmin = menuArray.filter((item) => {
    if (user?.roleName === 'super_admin') {
      return item;
    } else {
      return item.label !== 'Admin';
    }
  });

  return (
    <ul className="pt-[10px] ">
      {UpdateRouteWhenAdmin.map((item, index) => {
        return (
          <li className="mb-1" key={index}>
            <Link
              to={item?.url}
              className={`sidebar-menu-link group flex items-center align-middle !text-[13px] py-[10px] px-7 cursor-pointer rounded
                  hover:!text-[var(--mainBg-color)]
                  ${
                    item.url === pathname || item.relatedUrl.includes(pathname)
                      ? '!text-[var(--mainBg-color)] active'
                      : '!text-[#4d4d4d]'
                  }`}
            >
              <div
                className={`w-[18px] h-[18px] mr-3 transition-all duration-200 
                  ${
                    item.url === pathname || item.relatedUrl.includes(pathname)
                      ? 'bg-[var(--mainBg-color)]'
                      : 'bg-[var(--Icon-default-Icon)] group-hover:bg-[var(--mainBg-color)]'
                  }`}
                style={{
                  WebkitMaskImage: `url(${item.icon})`,
                  maskImage: `url(${item.icon})`,
                  maskRepeat: 'no-repeat',
                  maskSize: 'contain',
                  maskPosition: 'center',
                }}
              ></div>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default SubMenu;
