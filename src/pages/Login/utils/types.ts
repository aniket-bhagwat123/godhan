export interface User {
  _id: string;
  email: string;
  role?: string;
  firstName: string;
  lastName: string;
  roleName: string;
  verified: boolean;
  verificationCode: string | null;
  verificationCodeExpiry: string | null;
  resetToken: string | null;
  registerCode: number | null | string;
  createdAt: string;
  updatedAt: string;
  imageId?: string | null;
  imageUrl?: string | null;
  imageTitle?: string | null;
  fullName?: string | null;
}

export interface userData {
  user?: User;
}

export interface initialState {
  userData: userData;
  accessToken: string;
  limit: number | string;
  timer: number;
}

export interface LoginFormProps {
  email: string;
  password: string;
}

export interface LoginApiResponse {
  message: string;
  accessToken: string;
  user: User;
  permissions?: {
    restPermissions: unknown[];
    socketPermissions: unknown[];
  };
  status: number;
}
