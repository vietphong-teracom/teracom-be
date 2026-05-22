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
  const rows = await ds.query(`SELECT g.id, g.slug, g.order, t.lang, t.name
    FROM service_groups g
    JOIN service_group_translations t ON t.group_id = g.id
    WHERE g.site_id = $1
    ORDER BY g.order`, [parseInt(process.env.DEFAULT_SITE_ID || '1', 10)]);
  console.log(rows);
  await ds.destroy();
}

run().catch((e) => { console.error(e); process.exit(1); });
