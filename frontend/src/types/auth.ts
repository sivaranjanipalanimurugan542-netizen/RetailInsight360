export type UserRole = 'Admin' | 'Manager';
export type UserStatus = 'active' | 'inactive';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponseData {
  token: string;
  expiresIn: string;
  rememberMe: boolean;
  user: AuthUser;
}

export interface DashboardModule {
  id: string;
  name: string;
  moduleNumber: number;
  status: 'active' | 'planned';
}

export interface DashboardResponseData {
  scope: 'admin' | 'manager';
  welcomeMessage: string;
  user: AuthUser;
  modules: DashboardModule[];
}
