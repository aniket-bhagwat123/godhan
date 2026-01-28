export interface BannerResponse {
  _id: string;
  title: string;
  imageUrl: string;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BannerImage {
  _id: string;
  images: BannerResponse[];
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BannerImageData {
  banners: BannerImage[];
  pagination: Pagination;
}

export interface BannerImageResponse {
  success: boolean;
  message: string;
  data: BannerImageData;
  banners: BannerImage[];
}

export interface PageContent {
  htmlContent: string;
}

export interface Page {
  _id: string;
  type: string;
  pageContent: PageContent[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PagesData {
  pages: Page[];
}

export interface PagesResponse {
  success: boolean;
  message: string;
  data: PagesData;
  pages: Page[];
}

export interface BannerApiResponse {
  success: boolean;
  message: string;
  data: {
    banners: Array<{
      _id: string;
      images: Array<{
        imageId: string;
        bannerName: string;
        imageUrl: string;
        imageTitle: string;
        bannerType: string;
        isActive: boolean;
      }>;
      isActive: boolean;
      deletedAt: string | null;
      createdAt: string;
      updatedAt: string;
    }>;
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
  status: number;
  banners?: BannerImage[] | undefined;
}

export interface BannerDeleteResponse {
  success: boolean;
  message: string;
  data: {
    deleted: boolean;
    deletedId: string;
  };
}
