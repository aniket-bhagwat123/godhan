export interface ListTypes {
  _id: string;
  versionNumber: number;
  versionUrl: string;
  platform: string;
  description: string;
  updatedAt: string;
  deletedAt: string | null;
  isActive: boolean;
  isUpdated: boolean;
  createdAt: string;
}

export interface AppVersionListTypes {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface AppVersionState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  appVersions: AppVersionState;
}

export interface AppVersionListResponse {
  message: string;
  list: ListTypes[];
  pagination: Pagination;
  status?: number;
}

export interface DeleteAppVersionResponse {
  message: string;
  data: {
    message: string;
  };
}
