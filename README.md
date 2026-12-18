# RetailInsight360

Business Intelligence-Based Retail Performance Evaluation Framework for Enhancing Operational and Financial Performance.

## Module 1 — Authentication & Role-Based Access Control
- **Backend**: Node.js, Express, TypeScript, MySQL (`mysql2`), `bcrypt`, JWT
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Lucide React
- **Database**: `database/init.sql` (`retail_bi_db.users`)

## Quick Setup
1. Configure `backend/.env` (based on `backend/.env.example`) with your MySQL credentials.
2. Initialize database and seed demo users:
   ```bash
   cd backend
   npm install
   npm run db:init
   ```
3. Start backend and frontend servers:
   ```bash
   # Terminal 1
   cd backend && npm run dev

   # Terminal 2
   cd frontend && npm install && npm run dev
   ```
