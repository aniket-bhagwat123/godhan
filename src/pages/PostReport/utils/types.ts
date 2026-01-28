export interface ListTypes {
  _id: string;
  reportText: string;
  reportTextLc: string;
  description: string;
  isActive: boolean;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  deletedAt: string | null;
}

export interface PostReportData {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface PostRportState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  postReport: PostRportState;
}

export interface PostReportResponse {
  message: string;
  list: ListTypes[];
  pagination: Pagination;
  status?: number;
}

export interface DeletePostRportStateResponse {
  message: string;
  data: {
    message: string;
  };
}
