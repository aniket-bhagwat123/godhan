export interface ListTypes {
  [languageCode: string]: string | undefined;
  deletedAt: string;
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

export interface TranslationState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  translations: TranslationState;
}

export interface TranslationListResponse {
  message: string;
  translations: ListTypes[];
  pagination: Pagination;
}

export interface DeleteTranslationResponse {
  message: string;
  data: {
    message: string;
  };
}

export interface Translation {
  [languageCode: string]: string | undefined; // dynamic languages
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface TranslationData {
  message: string;
  translation: Translation;
}

export interface TranslationResponse {
  success: boolean;
  message: string;
  data: TranslationData;
  timestamp: string;
  path: string;
}
