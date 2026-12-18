import bcrypt from 'bcrypt';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { UserRepository } from '../src/repositories/userRepository.js';
import { clearRevokedTokensForTests } from '../src/services/tokenService.js';
import type { UserRecord } from '../src/types/auth.js';

let mockUsers: UserRecord[] = [];

const mockUserRepository: UserRepository = {
  async findByEmail(email: string) {
    return mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  },
  async findById(id: number) {
    return mockUsers.find((u) => u.id === id) ?? null;
  },
};

const app = createApp({
  userRepository: mockUserRepository,
  checkDatabase: async () => true,
});

beforeAll(async () => {
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const managerHash = await bcrypt.hash('Manager@123', 10);

  mockUsers = [
    {
      id: 1,
      name: 'System Administrator',
      email: 'admin@retailbi.com',
      password_hash: adminHash,
      role: 'Admin',
      status: 'active',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    },
    {
      id: 2,
      name: 'Retail Operations Manager',
      email: 'manager@retailbi.com',
      password_hash: managerHash,
      role: 'Manager',
      status: 'active',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    },
  ];
});

beforeEach(() => {
  clearRevokedTokensForTests();
});

describe('Module 1 Authentication API', () => {
  it('allows Admin login with valid credentials and returns JWT without password_hash', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@retailbi.com', password: 'Admin@123', rememberMe: true });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.role).toBe('Admin');
    expect(res.body.data.user.password_hash).toBeUndefined();
    expect(res.body.data.user.permissions).toContain('Manage users');
  });

  it('allows Manager login with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@retailbi.com', password: 'Manager@123', rememberMe: false });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('Manager');
    expect(res.body.data.user.permissions).toContain('View sales analytics');
  });

  it('rejects empty fields with 400 validation errors', async () => {
    const emptyEmail = await request(app).post('/api/auth/login').send({ email: '', password: 'Admin@123' });
    expect(emptyEmail.status).toBe(400);
    expect(emptyEmail.body.error.code).toBe('VALIDATION_ERROR');

    const emptyPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@retailbi.com', password: '' });
    expect(emptyPassword.status).toBe(400);
    expect(emptyPassword.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects invalid email format with 400 and unknown email with 401', async () => {
    const malformed = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: 'Admin@123' });
    expect(malformed.status).toBe(400);

    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@retailbi.com', password: 'Admin@123' });
    expect(unknown.status).toBe(401);
    expect(unknown.body.error.message).toBe('Invalid email or password.');
  });

  it('rejects invalid password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@retailbi.com', password: 'WrongPassword!' });

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid email or password.');
  });

  it('blocks unauthenticated access to /api/auth/me and dashboard routes', async () => {
    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.status).toBe(401);

    const adminRes = await request(app).get('/api/dashboard/admin');
    expect(adminRes.status).toBe(401);

    const managerRes = await request(app).get('/api/dashboard/manager');
    expect(managerRes.status).toBe(401);
  });

  it('enforces Admin-only route protection and blocks Manager from Admin routes', async () => {
    const managerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@retailbi.com', password: 'Manager@123' });
    const managerToken = managerLogin.body.data.token;

    const forbiddenAdmin = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(forbiddenAdmin.status).toBe(403);
    expect(forbiddenAdmin.body.error.code).toBe('FORBIDDEN');

    const allowedManager = await request(app)
      .get('/api/dashboard/manager')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(allowedManager.status).toBe(200);
    expect(allowedManager.body.data.scope).toBe('manager');
  });

  it('allows Admin access to Admin dashboard and /api/auth/me, and revokes token on logout', async () => {
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@retailbi.com', password: 'Admin@123' });
    const adminToken = adminLogin.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('admin@retailbi.com');

    const adminDash = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDash.status).toBe(200);
    expect(adminDash.body.data.scope).toBe('admin');

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(afterLogout.status).toBe(401);
  });
});
