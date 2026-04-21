const { Client } = require('pg');

const client = new Client({
  host: '125.212.225.148',
  port: 5342,
  database: 'teracom',
  user: 'teracom',
  password: 'qV4KaRJh1hxyIMeX',
});

const BASE_URL = 'https://data-minio.teracom.vn/teracom/home/achievement';
const SITE_ID = 1;

// Category IDs from DB: 2=Process Quality, 3=Information Security, 4=Qualification
const certifications = [
  {
    category_id: 2,
    logo: `${BASE_URL}/iso-9001.png`,
    order: 1,
    translations: [
      { lang: 'vi', name: 'ISO 9001:2015', description: 'Chứng chỉ hệ thống quản lý chất lượng quốc tế.' },
      { lang: 'en', name: 'ISO 9001:2015', description: 'International quality management system certification.' },
      { lang: 'ja', name: 'ISO 9001:2015', description: '国際品質マネジメントシステム認証。' },
    ],
  },
  {
    category_id: 3,
    logo: `${BASE_URL}/iso-27001.png`,
    order: 1,
    translations: [
      { lang: 'vi', name: 'ISO 27001:2013', description: 'Chứng chỉ hệ thống quản lý an toàn thông tin quốc tế.' },
      { lang: 'en', name: 'ISO 27001:2013', description: 'International information security management system certification.' },
      { lang: 'ja', name: 'ISO 27001:2013', description: '国際情報セキュリティマネジメントシステム認証。' },
    ],
  },
  {
    category_id: 4,
    logo: `${BASE_URL}/aws.png`,
    order: 1,
    translations: [
      { lang: 'vi', name: 'AWS Solutions Architect', description: 'Chứng chỉ kiến trúc sư giải pháp AWS.' },
      { lang: 'en', name: 'AWS Solutions Architect', description: 'AWS Solutions Architect Associate certification.' },
      { lang: 'ja', name: 'AWS Solutions Architect', description: 'AWSソリューションアーキテクト認定。' },
    ],
  },
  {
    category_id: 4,
    logo: `${BASE_URL}/istqb.png`,
    order: 2,
    translations: [
      { lang: 'vi', name: 'ISTQB', description: 'Chứng chỉ kiểm thử phần mềm quốc tế ISTQB.' },
      { lang: 'en', name: 'ISTQB', description: 'International Software Testing Qualifications Board certification.' },
      { lang: 'ja', name: 'ISTQB', description: 'ISTQB国際ソフトウェアテスト資格認定。' },
    ],
  },
  {
    category_id: 4,
    logo: `${BASE_URL}/pmp.png`,
    order: 3,
    translations: [
      { lang: 'vi', name: 'PMP', description: 'Chứng chỉ quản lý dự án chuyên nghiệp PMP.' },
      { lang: 'en', name: 'PMP', description: 'Project Management Professional certification.' },
      { lang: 'ja', name: 'PMP', description: 'プロジェクトマネジメントプロフェッショナル認定。' },
    ],
  },
  {
    category_id: 4,
    logo: `${BASE_URL}/psm-iii.png`,
    order: 4,
    translations: [
      { lang: 'vi', name: 'PSM III', description: 'Chứng chỉ Scrum Master chuyên nghiệp cấp III.' },
      { lang: 'en', name: 'PSM III', description: 'Professional Scrum Master III certification.' },
      { lang: 'ja', name: 'PSM III', description: 'プロフェッショナルスクラムマスターIII認定。' },
    ],
  },
  {
    category_id: 4,
    logo: `${BASE_URL}/ccba.png`,
    order: 5,
    translations: [
      { lang: 'vi', name: 'CCBA', description: 'Chứng chỉ phân tích nghiệp vụ CCBA của IIBA.' },
      { lang: 'en', name: 'CCBA', description: 'Certification of Capability in Business Analysis by IIBA.' },
      { lang: 'ja', name: 'CCBA', description: 'IIBAによるビジネス分析能力認定。' },
    ],
  },
];

async function seed() {
  await client.connect();
  console.log('Connected to DB');

  for (const cert of certifications) {
    const res = await client.query(
      `INSERT INTO certifications (site_id, category_id, logo, "order", is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, true, NOW(), NOW()) RETURNING id`,
      [SITE_ID, cert.category_id, cert.logo, cert.order],
    );
    const certId = res.rows[0].id;
    console.log(`Inserted certification id=${certId} (category=${cert.category_id})`);

    for (const t of cert.translations) {
      await client.query(
        `INSERT INTO certification_translations (certification_id, lang, name, description)
         VALUES ($1, $2, $3, $4)`,
        [certId, t.lang, t.name, t.description],
      );
    }
    console.log(`  → Inserted ${cert.translations.length} translations`);
  }

  await client.end();
  console.log('Done!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
