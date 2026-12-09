import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getCookie, deleteCookie } from './cookies';

// Định nghĩa base URL từ biến môi trường, fallback về Render backend nếu chưa cấu hình trên Vercel
const baseURL =
  process.env.NEXT_PUBLIC_API_URL || "https://lifeos-be-mmx9.onrender.com/";

// Khởi tạo instance Axios
const apiClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 60000, // Timeout 60s cho Render Free Tier cold start & upload
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function getApiErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
      return "Request timed out. The server may be waking up, please try again.";
    }
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

// Request Interceptor: Tự động đính kèm Token trước khi gửi request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Vì Next.js chạy cả phía Client và Server, ta cần kiểm tra `window` trước khi truy cập `localStorage`
    if (typeof window !== 'undefined') {
      const token = getCookie('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Nếu gửi FormData (ví dụ upload file), xóa Content-Type mặc định để trình duyệt tự thêm boundary
    if (config.data instanceof FormData && config.headers) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Xử lý phản hồi và xử lý lỗi tập trung
apiClient.interceptors.response.use(
  (response) => {
    // Bạn có thể chỉnh sửa để trả về response.data trực tiếp nếu muốn đơn giản hóa
    return response;
  },
  (error: AxiosError) => {
    // Xử lý các lỗi HTTP chung
    if (error.response) {
      const { status } = error.response;

      switch (status) {
        case 401:
          // Xử lý lỗi Unauthorized (hết hạn token, chưa đăng nhập...)
          if (typeof window !== 'undefined') {
            console.warn('Unauthorized! Redirecting to login...');
            deleteCookie('token'); // Xóa token cũ

            // Chỉ redirect nếu không ở trang login/register để tránh loop
            const currentPath = window.location.pathname;
            if (currentPath !== '/login' && currentPath !== '/register') {
              window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
            }
          }
          break;
        case 403:
          console.error('Forbidden! You do not have permission to access this resource.');
          break;
        case 404:
          console.error('Resource not found.');
          break;
        case 500:
          console.error('Internal Server Error. Please try again later.');
          break;
        default:
          console.error(`API Error (${status}):`, error.response.data);
      }
    } else if (error.request) {
      // Yêu cầu đã được gửi nhưng không nhận được phản hồi (Network Error hoặc Timeout)
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.error('Request Timeout: The server took longer than expected to respond.');
      } else {
        console.error('Network Error: No response received from server.');
      }
    } else {
      // Lỗi cấu hình request
      console.error('Request configuration error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
