import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DemoUserSeed {
  name: string;
  email: string;
  password: string;
  role: 'Admin' | 'Manager';
}

const DEMO_USERS: DemoUserSeed[] = [
  {
    name: 'System Administrator',
    email: 'admin@retailbi.com',
    password: 'Admin@123',
    role: 'Admin',
  },
  {
    name: 'Retail Operations Manager',
    email: 'manager@retailbi.com',
    password: 'Manager@123',
    role: 'Manager',
  },
];

async function initDatabase(): Promise<void> {
  const initSqlPath = path.resolve(__dirname, '../../../database/init.sql');
  const initSql = await fs.readFile(initSqlPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    console.log(`Connecting to MySQL at ${env.db.host}:${env.db.port} as ${env.db.user}...`);
    await connection.query(initSql);
    await connection.query(`USE \`${env.db.database}\``);
    console.log(`Database "${env.db.database}" and "users" table initialized.`);

    for (const demoUser of DEMO_USERS) {
      const passwordHash = await bcrypt.hash(demoUser.password, env.bcryptSaltRounds);
      await connection.execute(
        `INSERT INTO users (name, email, password_hash, role, status)
         VALUES (?, ?, ?, ?, 'active')
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           password_hash = VALUES(password_hash),
           role = VALUES(role),
           status = 'active'`,
        [demoUser.name, demoUser.email, passwordHash, demoUser.role]
      );
      console.log(`Seeded ${demoUser.role} account: ${demoUser.email}`);
    }

    console.log('Database initialization completed successfully.');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error('Database initialization failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
