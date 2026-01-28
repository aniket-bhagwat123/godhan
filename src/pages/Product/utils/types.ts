export interface ProductDetails {
  color: string;
  size: string;
  material: string;
  tags: string[];
  warranty: string;
}
export interface ListTypes {
  _id: string;
  productName: string;
  productDescription: string;
  productPrice: number;
  categoryId: string;
  isActive: boolean;
  imageId: string;
  imageUrl: string;
  imageTitle: string;
  deletedAt: string | null;
  productDetails: ProductDetails;
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface ProductState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  product: ProductState;
}

export interface ProductListResponse {
  message: string;
  products: ListTypes[];
  pagination: Pagination;
}

export interface DeleteProductResponse {
  message: string;
  data: {
    message: string;
  };
}

export interface SelectOptionType {
  label: string;
  value: string;
  helperCategoryId?: { _id: string; HelperCategoryName: string }[];
}

export interface Variant {
  size: string;
  price: string;
  finalPrice?: string;
}

// Root API response
export interface ReviewsResponse {
  success: boolean;
  message: string;
  data: ReviewsData;
}

// Data wrapper
export interface ReviewsData {
  reviews: ReviewListingResponse[];
  pagination: Pagination;
}

// Individual review
export interface ReviewListingResponse {
  _id: string;
  productId: string;
  userId: string;
  rating: number;
  description: string;
  images: ReviewImage[];
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: ReviewUser;
}

// Review image
export interface ReviewImage {
  id: string;
  url: string;
  thumbnail: string;
  _id: string;
}

// Review user
export interface ReviewUser {
  id: string;
  name: string;
  fullName: string;
  avatar?: string; // optional because it may not always exist
}

export interface DeleteReviewResponse {
  success: boolean;
  message: string;
  data: null;
}
