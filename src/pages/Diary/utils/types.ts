export interface FarmID {
  _id: string;
  userId: string;
  fullName: string;
  farmName: string;
  isActive: boolean;
  isPrimary: boolean;
  farmAddress: string;
  deletedAt: string | null;
  imageId: string;
  imageUrl: string;
  imageTitle: string;
  createdAt: string; // or Date
  updatedAt: string; // or Date
}

export interface ListTypes {
  _id: string;
  userId: string;
  farmID: FarmID; // nested object
  type: string; // "Income" | "Expense" (optional: union types)
  category: string;
  otherDetails: string;
  amount: number;
  isActive: boolean;
  date: string; // or Date
  deletedAt: string | null;
  createdAt: string; // or Date
  updatedAt: string; // or Date
}

export interface FarnsListTypes {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface DiariesState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  diaries: DiariesState;
}

export interface DiariesListResponse {
  message: string;
  diaries: ListTypes[];
  pagination: Pagination;
}

export interface DeleteDiariesResponse {
  message: string;
  data: {
    message: string;
  };
}
