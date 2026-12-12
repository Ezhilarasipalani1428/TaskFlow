/**
 * Create the database tables from database/schema.sql.
 *
 *   cd backend && npm run db:init
 *
 * This uses the credentials from backend/.env. It reads the schema file and
 * runs it statement by statement (mysql2 does not allow multiple statements on
 * a pooled connection by default).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const here = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const schemaPath = path.resolve(here, '../../database/schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  await connection.query(sql);
  await connection.end();
  console.log(`[db:init] schema applied to "${env.db.database}" via ${env.db.user}@${env.db.host}`);
}

main().catch((error) => {
  console.error('[db:init] failed:', error.message);
  process.exit(1);
});
