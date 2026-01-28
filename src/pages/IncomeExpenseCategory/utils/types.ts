export interface ListTypes {
  _id: string;
  type: 'income' | 'expense';
  categoryName: string;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface IncomeExpenseCategoryState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  categories: IncomeExpenseCategoryState;
}

export interface IncomeExpenseCategoryListResponse {
  message: string;
  categories: ListTypes[];
  pagination: Pagination;
}

export interface DeleteIncomeExpenseCategoryResponse {
  message: string;
  data: {
    message: string;
  };
}
