export interface DashboardApiResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

export interface DashboardData {
  totalUsers: number;
  totalProducts: number;
  totalProductOrders: number;
  totalAmount: number;
}
