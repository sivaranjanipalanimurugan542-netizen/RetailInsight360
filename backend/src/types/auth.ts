export type UserRole = 'Admin' | 'Manager';
export type UserStatus = 'active' | 'inactive';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  created_at: Date;
  updated_at: Date;
}

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  permissions: readonly string[];
}

export interface AuthTokenPayload {
  sub: number;
  email: string;
  role: UserRole;
  jti: string;
  iat?: number;
  exp?: number;
}

export const ROLE_PERMISSIONS: Record<UserRole, readonly string[]> = {
  Admin: [
    'Access the complete application',
    'Manage users',
    'Manage stores',
    'Access all analytics',
    'Manage datasets',
    'Access reports',
    'Manage system settings',
  ],
  Manager: [
    'Access the business dashboard',
    'View sales analytics',
    'View financial analytics',
    'View inventory analytics',
    'View operational performance',
    'View reports',
  ],
} as const;

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    created_at: user.created_at instanceof Date ? user.created_at.toISOString() : String(user.created_at),
    updated_at: user.updated_at instanceof Date ? user.updated_at.toISOString() : String(user.updated_at),
    permissions: ROLE_PERMISSIONS[user.role],
  };
}
