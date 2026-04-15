#!/usr/bin/env node
/**
 * Wrapper for TypeORM migration:generate
 * Usage: npm run db:generate <MigrationName>
 */
const { execSync } = require('child_process');
const path = require('path');

const name = process.argv[2];

if (!name) {
  console.error('Error: Migration name is required.');
  console.error('Usage: npm run db:generate <PascalCaseName>');
  console.error('Example: npm run db:generate CreateUsersTable');
  process.exit(1);
}

if (!/^[A-Z][A-Za-z0-9]+$/.test(name)) {
  console.error('Error: Migration name must be PascalCase (e.g. CreateUsersTable).');
  process.exit(1);
}

const migrationsDir = path.resolve(__dirname, '../migrations');
const dataSource = path.resolve(__dirname, '../config/database.config.ts');
const cmd = `ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:generate ${migrationsDir}/${name} -d ${dataSource}`;

console.log(`Running: ${cmd}\n`);

try {
  execSync(cmd, { stdio: 'inherit' });
} catch (err) {
  process.exit(1);
}
