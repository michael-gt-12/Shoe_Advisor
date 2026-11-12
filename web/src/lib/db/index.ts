import { SqlDatabase } from './database.ts';
import { PostgresDatabase } from './postgres.ts';

// Check if PostgreSQL / Supabase connection string is provided
const connectionString =
  process.env.DATABASE_URL ||
  process.env.SUPABASE_DATABASE_URL ||
  process.env.POSTGRES_URL;

const globalForDb = globalThis as unknown as { appDb?: any };

function createDatabaseInstance() {
  if (connectionString) {
    console.log('[Database] Connecting to PostgreSQL (Supabase)...');
    return new PostgresDatabase(connectionString);
  } else {
    console.log('[Database] Using local embedded SQLite database engine (set DATABASE_URL to connect to Supabase)...');
    return new SqlDatabase();
  }
}

export const db = globalForDb.appDb || createDatabaseInstance();
if (process.env.NODE_ENV !== 'production') globalForDb.appDb = db;

