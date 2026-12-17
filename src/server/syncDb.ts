import 'dotenv/config';
import { isDatabaseConfigured } from './db.js';
import { syncDatabaseSchema } from './models.js';

async function main(): Promise<void> {
  if (!isDatabaseConfigured()) {
    console.error('DATABASE_URL is not configured. Set DATABASE_URL before syncing the database.');
    process.exit(1);
  }
  await syncDatabaseSchema();
  console.log('Database schema synced and baseline materials seeded.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to sync database schema:', err);
  process.exit(1);
});
