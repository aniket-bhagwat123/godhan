export interface ListTypes {
  _id: string;
  firstName: string;
  middleName?: string | null; // optional or nullable
  lastName: string;
  email: string;
  phone: string;
  address: string;
  deletedAt?: string | null; // nullable, optional if not always present
  isActive: boolean;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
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

export interface CustomerState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  customer: CustomerState;
}

export interface CustomersListResponse {
  message: string;
  customers: ListTypes[];
  pagination: Pagination;
}

export interface DeleteCategoryResponse {
  message: string;
  data: {
    message: string;
  };
}
