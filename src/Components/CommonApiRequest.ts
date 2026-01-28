import axios, { type AxiosRequestConfig, type Method } from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL; // Replace with your API base URL

export interface ApiResponse<T> {
  status: number;
  data: T;
  message?: string;
}

// Generic API request function
const CommonApiRequest = async <T, B = unknown>(
  method: Method,
  endpoint: string,
  data?: B, // <--- make it generic
  setLoading?: (loading: boolean) => void,
  config: AxiosRequestConfig = {}
): Promise<ApiResponse<T>> => {
  if (setLoading) setLoading(true);

  try {
    const url = `${BASE_URL}${endpoint}`;
    const response = await axios({
      method,
      url,
      data: method.toLowerCase() === 'get' ? undefined : data,
      params: method.toLowerCase() === 'get' ? data : undefined,
      ...config,
    });

    return {
      ...response.data,
      status: 200,
    };
  } catch (error) {
    const err = error as { response?: { status?: number; data?: unknown } };
    return {
      status: err.response?.status ?? 500,
      data: (err.response?.data ?? {}) as T,
    };
  } finally {
    if (setLoading) setLoading(false);
  }
};

export default CommonApiRequest;
