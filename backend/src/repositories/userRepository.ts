import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import type { UserRecord, UserRole, UserStatus } from '../types/auth.js';

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  created_at: Date;
  updated_at: Date;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: number): Promise<UserRecord | null>;
}

export const mysqlUserRepository: UserRepository = {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const [rows] = await pool.execute<UserRow[]>(
      `SELECT id, name, email, password_hash, role, status, created_at, updated_at
       FROM users
       WHERE LOWER(email) = LOWER(?)
       LIMIT 1`,
      [email]
    );
    return rows[0] ?? null;
  },

  async findById(id: number): Promise<UserRecord | null> {
    const [rows] = await pool.execute<UserRow[]>(
      `SELECT id, name, email, password_hash, role, status, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] ?? null;
  },
};
