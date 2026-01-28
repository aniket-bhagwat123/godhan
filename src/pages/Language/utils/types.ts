export interface ListTypes {
  language: string;
  deletedAt: string | null;
  isActive: boolean;
  code: string;
  _id: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface IndependepntListTypes {
  language: string;
  deletedAt: string | null;
  isActive: boolean;
  code: string;
  _id: string;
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

export interface LanguageState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  languages: LanguageState;
  languagesAll: ListTypes[];
}

export interface LanguageListResponse {
  message: string;
  languages: ListTypes[];
  pagination: Pagination;
}

export interface DeleteLanguageResponse {
  message: string;
  data: {
    message: string;
  };
}
