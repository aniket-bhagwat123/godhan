export interface ListTypes {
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
  createdAt: string; // or Date if you prefer
  updatedAt: string; // or Date if you prefer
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

export interface FarmsState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  farms: FarmsState;
}

export interface FarmsListResponse {
  message: string;
  farms: ListTypes[];
  pagination: Pagination;
}

export interface DeleteFarmsResponse {
  message: string;
  data: {
    message: string;
  };
}
