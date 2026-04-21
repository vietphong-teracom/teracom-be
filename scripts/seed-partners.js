const { Client } = require('pg');

const client = new Client({
  host: '125.212.225.148',
  port: 5342,
  database: 'teracom',
  user: 'teracom',
  password: 'qV4KaRJh1hxyIMeX',
});

const BASE_URL = 'https://data-minio.teracom.vn/teracom/home/partners';
const SITE_ID = 1;

const partners = [
  { name: 'CSC',        logo: `${BASE_URL}/csc.png`,        website: null, order: 1 },
  { name: 'EVN',        logo: `${BASE_URL}/evn.png`,        website: null, order: 2 },
  { name: 'Flaro',      logo: `${BASE_URL}/flaro.png`,      website: null, order: 3 },
  { name: 'Haudi',      logo: `${BASE_URL}/haudi.png`,      website: null, order: 4 },
  { name: 'Hybrid',     logo: `${BASE_URL}/hybrid.png`,     website: null, order: 5 },
  { name: 'NCS',        logo: `${BASE_URL}/ncs.png`,        website: null, order: 6 },
  { name: 'NGS',        logo: `${BASE_URL}/ngs.png`,        website: null, order: 7 },
  { name: 'Seiko',      logo: `${BASE_URL}/seiko.png`,      website: null, order: 8 },
  { name: 'Will Smart', logo: `${BASE_URL}/will-smart.png`, website: null, order: 9 },
];

async function seed() {
  await client.connect();
  console.log('Connected to DB');

  for (const p of partners) {
    const res = await client.query(
      `INSERT INTO partners (site_id, name, logo, website, "order", status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'active', NOW(), NOW()) RETURNING id`,
      [SITE_ID, p.name, p.logo, p.website, p.order],
    );
    console.log(`Inserted partner id=${res.rows[0].id}: ${p.name}`);
  }

  await client.end();
  console.log('Done!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
