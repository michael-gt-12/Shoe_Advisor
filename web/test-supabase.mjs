import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';

// Read connection string from .env.local
const envContent = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8');
const match = envContent.match(/DATABASE_URL=["']?([^"'\r\n]+)["']?/);

if (!match) {
  console.error('DATABASE_URL not found in .env.local');
  process.exit(1);
}

const connectionString = match[1];
console.log('Connecting to Supabase PostgreSQL at:', connectionString.replace(/:[^:@]+@/, ':****@'));

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000
});

try {
  const client = await pool.connect();
  console.log('✓ Successfully connected to Supabase PostgreSQL database!');

  const userCount = (await client.query('SELECT COUNT(*) as count FROM users')).rows[0].count;
  const consCount = (await client.query('SELECT COUNT(*) as count FROM consultations')).rows[0].count;
  const subCount = (await client.query('SELECT COUNT(*) as count FROM model_submissions')).rows[0].count;
  const catCount = (await client.query('SELECT COUNT(*) as count FROM catalog_shoes')).rows[0].count;

  console.log('Database live summary:');
  console.log(`- Users in Supabase: ${userCount}`);
  console.log(`- Consultations in Supabase: ${consCount}`);
  console.log(`- Model Submissions in Supabase: ${subCount}`);
  console.log(`- Catalog Shoes in Supabase: ${catCount}`);

  client.release();
  await pool.end();
  console.log('\nSupabase test completed successfully!');
} catch (err) {
  console.error('Connection failed:', err.message);
  process.exit(1);
}

