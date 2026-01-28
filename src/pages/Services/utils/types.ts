export interface ListTypes {
  _id: string;
  serviceTitle: string;
  serviceDescription: string;
  isActive: boolean;
  deletedAt: string | null;
  imageId: string;
  imageUrl: string;
  imageTitle: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceListTypes {
  _id: string;
  serviceTitle: string;
  serviceDescription: string;
  isActive: boolean;
  deletedAt: string | null;
  imageId: string;
  imageUrl: string;
  imageTitle: string;
  createdAt: string;
  updatedAt: string;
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

export interface ServiceState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  services: ServiceState;
}

export interface ServicesListResponse {
  message: string;
  serviceLists: ListTypes[];
  pagination: Pagination;
}

export interface DeleteServicesResponse {
  message: string;
  data: {
    message: string;
  };
}
