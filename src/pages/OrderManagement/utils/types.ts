export interface OrdersDetails {
  color: string;
  size: string;
  material: string;
  tags: string[];
  warranty: string;
}
export interface ListTypes {
  _id: string;
  orderId: string;
  productId: string;
  amount: number;
  quantity: number;
  paymentStatus: 'success' | 'failed' | 'pending' | string;
  orderStatus: 'created' | 'processing' | 'completed' | 'cancelled' | string;
  userId: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  alternateMobileNumber: string;
  email: string;
  orderNote: string;
  isActive: boolean;
  deletedAt: string; // or Date
  shippingAddressId: string;
  cartIds: string; // OR string[] if you split: "id1,id2,id3"
  createdAt: string; // or Date
  updatedAt: string; // or Date
}

type Pagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
};

export interface OrdersState {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  orders: OrdersState;
}

export interface OrdersListResponse {
  message: string;
  orders: ListTypes[];
  pagination: Pagination;
}

export interface DeleteOrdersResponse {
  message: string;
  data: {
    message: string;
  };
}

export interface SelectOptionType {
  label: string;
  value: string;
}

// types.ts

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface ProductOrderResponse {
  productOrder: ProductOrder;
}

export interface ProductOrder {
  _id: string;
  orderId: string;
  amount: number;
  paymentStatus: string;
  orderStatus: string;
  userId: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  paymentMethod: string;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  paymentLinkId?: string;
  shippingAddressId?: string;
  cartIds?: string; // comma separated ids in the payload
  shippingAddress?: ShippingAddress;
  products: Product[];
}

export interface ShippingAddress {
  _id: string;
  userId: string;
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
  pinCode?: string;
  isActive: boolean;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface Product {
  quantity: number;
  product_gallery: ProductGalleryItem[];
  variants: Variant[];
  _id: string;
  productName: string;
  productDescription: string;
  productPrice: number;
  categoryId: string;
  isActive: boolean;
  imageId?: string;
  imageUrl?: string;
  imageTitle?: string;
  productDetails: string; // raw JSON string in payload, parse if needed
  gst?: number; // percentage e.g. 5
  shippingCharges?: number;
  discount?: number;
  isStockAvailable?: boolean;
  createdAt?: string; // ISO date string
  updatedAt?: string; // ISO date string
  product?: ProductItem;
  selectedVariant?: Variant;
}

export interface ProductItem {
  product_gallery: ProductGalleryItem[];
  variants: Variant[];
  _id: string;
  productName: string;
  productDescription: string;
  productPrice: number;
  categoryId: string;
  isActive: boolean;
  imageId?: string;
  imageUrl?: string;
  imageTitle?: string;
  productDetails: string; // raw JSON string in payload, parse if needed
  gst?: number; // percentage e.g. 5
  shippingCharges?: number;
  discount?: number;
  isStockAvailable?: boolean;
  createdAt?: string; // ISO date string
  updatedAt?: string; // ISO date string
}

export interface ProductGalleryItem {
  id: string;
  url: string;
  title?: string;
}

export interface Variant {
  finalPrice: number;
  _id: string;
  size: string;
  price: number;
}
