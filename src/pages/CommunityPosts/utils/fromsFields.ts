import type { Column } from '../../../Components/TableLayout';
import { PrivateRoutesLinks } from '../../../utils/static';
import type { ListTypes } from '../../Category/utils/types';

export const TableColumns: Column<ListTypes>[] = [
  {
    label: 'Caption',
    key: 'caption' as keyof ListTypes,
    type: 'hyper_link',
    navigateTo: PrivateRoutesLinks.COMMUNITY_POST_DETAILS,
    setwidth: 250,
  },
  { label: 'Full Name', key: 'user' as keyof ListTypes, type: 'getObjectFromNameCheckExists', value: 'fullName' },
  { label: 'Likes', key: 'likeCount' as keyof ListTypes, type: 'text' },
  { label: 'Comments', key: 'commentCount' as keyof ListTypes, type: 'text' },
  { label: 'Reports', key: 'reportCount' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status_toggle' },
];
