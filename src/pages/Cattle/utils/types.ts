export interface Farm {
  _id: string;
  userId: string;
  fullName: string;
  farmName: string;
  isActive: boolean;
  isPrimary: boolean;
  farmAddress: string;
  deletedAt: string | null;
  imageId: string | null;
  imageUrl: string | null;
  imageTitle: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListTypes {
  _id: string;
  cattleType: string;
  imageId: string | null;
  imageUrl: string | null;
  imageTitle: string | null;
  govtId: string;
  cattleName: string;
  year: number;
  month: number;
  cattleBreed: string;
  weight: number;
  lactation: number;
  farmId: Farm; // nested object
  userId: string;
  deviceId: string;
  morningMilk: number;
  eveningMilk: number;
  morningTime: string;
  eveningTime: string;
  recordDate: string; // ISO date string
  isActive: boolean;
  deletedAt: string | null;
  lang: string;
  createdAt: string;
  updatedAt: string;
}

export interface CattleListTypes {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface CattleState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  cattle: CattleState;
}

export interface CattleListResponse {
  message: string;
  cattle: ListTypes[];
  pagination: Pagination;
}

export interface DeleteCattleResponse {
  message: string;
  data: {
    message: string;
  };
}
