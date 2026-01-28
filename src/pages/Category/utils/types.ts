export interface ListTypes {
  _id: string;
  categoryName: string;
  categoryDescription: string;
  categoryId?: { _id: string };
  isActive: boolean;
  imageId?: string;
  imageTitle?: string;
  imageUrl?: string;
  deletedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryListTypes {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface CategoryState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  category: CategoryState;
}

export interface CategoryListResponse {
  message: string;
  categories: ListTypes[];
  pagination: Pagination;
  status?: number;
}

export interface DeleteCategoryResponse {
  message: string;
  data: {
    message: string;
  };
}
