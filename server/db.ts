import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// Use Supabase connection string if available, otherwise fallback to DATABASE_URL
const connectionString = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

if (!connectionString && !process.env.DATABASE_URL) {
  throw new Error(
    "SUPABASE_DB_URL or DATABASE_URL must be set.",
  );
}

// For Supabase/external Postgres, we might need SSL
export const pool = new Pool({ 
  connectionString,
  ssl: connectionString.includes("supabase.co") ? { rejectUnauthorized: false } : false
});
export const db = drizzle(pool, { schema });
