export interface User {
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
  profileCreated: boolean;
}

export interface ProfileResponse {
  message: string;
  user?: User;
}
