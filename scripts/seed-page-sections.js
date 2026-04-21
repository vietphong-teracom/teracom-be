const { Client } = require('pg');

const client = new Client({
  host: '125.212.225.148',
  port: 5342,
  database: 'teracom',
  user: 'teracom',
  password: 'qV4KaRJh1hxyIMeX',
});

const SITE_ID = 1;

const sections = [
  {
    section_key: 'news',
    order: 1,
    translations: [
      { lang: 'vi', tag: 'Tin tức', heading: 'Những Dấu Ấn Trên Hành Trình', subheading: null },
      { lang: 'en', tag: 'News', heading: 'The Highlights of Our Journey', subheading: null },
      { lang: 'ja', tag: 'ニュース', heading: '私たちの歩みのハイライト', subheading: null },
    ],
  },
  {
    section_key: 'partners',
    order: 2,
    translations: [
      { lang: 'vi', tag: 'Đối tác', heading: 'Những Người Đồng Hành', subheading: null },
      { lang: 'en', tag: 'Partner', heading: 'Those Who Journey With Us', subheading: null },
      { lang: 'ja', tag: 'パートナー', heading: '共に歩む仲間たち', subheading: null },
    ],
  },
  {
    section_key: 'certifications',
    order: 3,
    translations: [
      { lang: 'vi', tag: 'Thành tựu', heading: 'Chứng Chỉ Quốc Tế', subheading: null },
      { lang: 'en', tag: 'Achievement', heading: 'International Certification', subheading: null },
      { lang: 'ja', tag: '実績', heading: '国際認定', subheading: null },
    ],
  },
];

async function seed() {
  await client.connect();
  console.log('Connected to DB');

  for (const s of sections) {
    const res = await client.query(
      `INSERT INTO page_sections (site_id, section_key, "order", is_active, created_at, updated_at)
       VALUES ($1, $2, $3, true, NOW(), NOW()) RETURNING id`,
      [SITE_ID, s.section_key, s.order],
    );
    const sectionId = res.rows[0].id;
    console.log(`Inserted section id=${sectionId}: ${s.section_key}`);

    for (const t of s.translations) {
      await client.query(
        `INSERT INTO page_section_translations (section_id, lang, tag, heading, subheading)
         VALUES ($1, $2, $3, $4, $5)`,
        [sectionId, t.lang, t.tag, t.heading, t.subheading],
      );
    }
    console.log(`  → Inserted ${s.translations.length} translations`);
  }

  await client.end();
  console.log('Done!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
