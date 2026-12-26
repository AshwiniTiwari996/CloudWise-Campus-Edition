import { neon } from '@neondatabase/serverless';
export function getSql(){ if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured. Add your Neon connection string in the deployment environment.'); return neon(process.env.DATABASE_URL); }
export async function ensureTable(){ const sql=getSql(); await sql`CREATE TABLE IF NOT EXISTS scenarios (id TEXT PRIMARY KEY, name TEXT NOT NULL, workload JSONB NOT NULL, estimate JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`; }
