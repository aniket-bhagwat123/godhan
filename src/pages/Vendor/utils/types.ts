export interface ListTypes {
  _id: string;
  email: string;
  fullName: string;
  imageId: string | null;
  imageUrl: string | null;
  imageTitle: string | null;
  language: string | null;
  password: string;
  roleId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
  address: string;
  roleName: string;
  verified: boolean;
  verificationCode: string | null;
  verificationCodeExpiry: string | null;
  resetToken: string | null;
  registerCode: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  isActive: boolean;
  isApprovedByAdmin?: string;
}

export interface UsersListTypes {
  list?: ListTypes[];
  pagination?: Pagination;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface UsersState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  vendorUsers: UsersState;
  serviceRequests: UsersState;
}

export interface UsersListResponse {
  message: string;
  users: ListTypes[];
  pagination: Pagination;
}

export interface DeleteUsersResponse {
  message: string;
  data: {
    message: string;
  };
}
export interface GetUserResponse {
  success: boolean;
  message: string;
  data: {
    users: User;
  };
}

export interface User {
  _id: string;
  email: string;
  fullName: string | null;
  imageId: string | null;
  imageUrl: string | null;
  imageTitle: string | null;
  language: string | null;
  password: string;
  roleId: string;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  address: string | null;
  roleName: string;
  verified: boolean;
  verificationCode: string | null;
  verificationCodeExpiry: string | null;
  resetToken: string | null;
  registerCode: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  isActive: boolean;
}

export interface UserDashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

export interface DashboardData {
  totalFarmCount: number;
  totalCattleCount: number;
  farmList: FarmItem[];
}

export interface FarmItem {
  _id: string;
  farmName: string;
  farmAddress: string;
  isPrimary: boolean;
  isActive: boolean;
  cattleCount: number;
  cattleList: CattleItem[];
}

export interface CattleItem {
  _id: string;
  cattleType: string;
  cattleName: string;
}
