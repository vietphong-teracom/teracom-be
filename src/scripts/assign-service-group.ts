import { DataSource } from 'typeorm';
import { join } from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

async function run() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || '125.212.225.148',
    port: parseInt(process.env.DB_PORT || '5342', 10),
    database: process.env.DB_NAME || 'teracom',
    username: process.env.DB_USERNAME || 'teracom',
    password: process.env.DB_PASSWORD || '',
    entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
    synchronize: false,
    logging: false,
  });

  await ds.initialize();

  // Update a sample service to belong to group id 1 (software-development)
  const serviceId = parseInt(process.env.SAMPLE_SERVICE_ID || '10', 10);
  const groupId = parseInt(process.env.SAMPLE_GROUP_ID || '1', 10);
  await ds.query('UPDATE services SET group_id = $1 WHERE id = $2', [groupId, serviceId]);
  console.log(`Assigned service ${serviceId} to group ${groupId}`);

  await ds.destroy();
}

run().catch((e) => { console.error(e); process.exit(1); });
