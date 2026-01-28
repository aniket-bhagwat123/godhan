export interface ListTypes {
  _id: string;
  HelperCategoryName: string;
  HelperCategoryDescription: string;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface HelperCategoryState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  helperCategories: HelperCategoryState;
}

export interface HelperCategoryListResponse {
  message: string;
  helperCategories: ListTypes[];
  pagination: Pagination;
}

export interface DeleteHelperCategoryResponse {
  message: string;
  data: {
    message: string;
  };
}
