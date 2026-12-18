import type {
  AuthUser,
  DashboardResponseData,
  LoginCredentials,
  LoginResponseData,
} from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
    this.name = 'ApiError';
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the authentication server. Please verify the backend service is running.',
      0,
      'NETWORK_ERROR'
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed with status ${response.status}`;
    const code = payload?.error?.code || 'REQUEST_FAILED';
    throw new ApiError(message, response.status, code);
  }

  return payload.data as T;
}

export const authApi = {
  login(credentials: LoginCredentials): Promise<LoginResponseData> {
    return request<LoginResponseData>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  logout(token: string): Promise<void> {
    return request<void>(
      '/auth/logout',
      {
        method: 'POST',
      },
      token
    );
  },

  getMe(token: string): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>('/auth/me', { method: 'GET' }, token);
  },
};

export const dashboardApi = {
  getAdminDashboard(token: string): Promise<DashboardResponseData> {
    return request<DashboardResponseData>('/dashboard/admin', { method: 'GET' }, token);
  },

  getManagerDashboard(token: string): Promise<DashboardResponseData> {
    return request<DashboardResponseData>('/dashboard/manager', { method: 'GET' }, token);
  },
};
