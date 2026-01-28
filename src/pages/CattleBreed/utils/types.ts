export interface ListTypes {
  _id: string;
  authorId?: string;
  breedName: string;
  isActive: boolean;
  deletedAt?: string | null;
  createdAt?: string; // ISO date string
  updatedAt?: string; // ISO date string
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface CattleBreedsState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  breeds: CattleBreedsState;
}

export interface CattleBreedsListResponse {
  message: string;
  breeds: ListTypes[];
  pagination: Pagination;
}

export interface DeleteCattleBreedsResponse {
  message: string;
  data: {
    message: string;
  };
}
