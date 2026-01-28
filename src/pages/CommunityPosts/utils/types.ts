export interface PostListApiResponse {
  message: string;
  posts: ListTypes[];
  pagination: Pagination;
  status?: number;
}

export interface PostListData {
  list?: ListTypes[];
  pagination?: Pagination;
}

export interface InitialState {
  posts: PostListData;
}

export interface ListTypes {
  id: string;
  userId: string;
  caption: string;
  likeCount: number;
  commentCount: number;
  reportCount: number;
  isActive: boolean;
  existingLike: boolean;
  createdAt: string;
  updatedAt: string;

  images: PostImage[];
  comments: Comment[];
  reports?: Report[];

  user: User;
}

export interface PostImage {
  id: string;
  imageUrl: string;
  thumbnail: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  text: string;
  user: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  postId: string;
  reportedBy: string;
  reason: string;
  user: User | null;
  reportDetails: unknown | null;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  fullName: string;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
}

export interface DeleteCommunityPostResponse {
  message: string;
  status?: number;
  success?: boolean;
}
