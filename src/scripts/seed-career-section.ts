/**
 * DEPRECATED: Seed script for careers section (key = 'careers')
 *
 * ⚠️  THIS SCRIPT IS DEPRECATED - Use `npm run db:seed:about-us` instead
 *
 * Migration Context:
 * - Careers section has been moved from home_sections (page-sections module)
 *   to about_sections (about-us module) as of 2026-05-08.
 * - The source-of-truth for careers section data is now managed by seed-about-us.ts
 * - Public endpoint: /public/about-us/careers (instead of /public/home-sections/careers)
 * - Admin endpoint: /about-us/careers (instead of /home-sections/:id)
 *
 * What This Script Does (Legacy):
 * Creates 1 section for "Life at TERACOM" with benefits + development items
 * for site_id=1. Idempotent — safe to run multiple times.
 *
 * Why It's Deprecated:
 * 1. Data is now seeded by seed-about-us.ts as the canonical source
 * 2. Running this script may recreate data in home_sections that migration deleted
 * 3. Can cause data inconsistency if both home-sections and about-sections contain careers
 *
 * Migration Reference:
 * - Migration: 1778510000000-MoveCareersSectionToAboutUs.ts
 * - Status: Data automatically migrated and old records soft-deleted
 *
 * New Command:
 * npm run db:seed:about-us
 *
 * Emergency Rollback (if needed):
 * npm run db:revert  # Runs migration down() to restore home_sections careers data
 */
import 'reflect-metadata';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

const SITE_ID = 1;
const LANGS = ['vi', 'en', 'ja'] as const;

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || '125.212.225.148',
  port: parseInt(process.env.DB_PORT || '5342', 10),
  database: process.env.DB_NAME || 'teracom',
  username: process.env.DB_USERNAME || 'greentalk',
  password: process.env.DB_PASSWORD || '',
  entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
  synchronize: false,
  logging: false,
});

// ─── Items data (group + icon placeholder) ────────────────────────────────────

const ITEMS = {
  vi: [
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Bảo hiểm đầy đủ', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Lương Hàng 13', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Thưởng ngày lễ', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Team Building', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Lộ trình nghề nghiệp', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Học tập liên tục', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Thăng tiến theo năng lực', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Cơ hội đa phòng ban', description: '' },
  ],
  en: [
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Full Insurance', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: '13th Month Salary', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Holiday Bonus', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'Team Building', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Career Path', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Continuous Learning', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Performance-Based Advancement', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'Cross-Functional Opportunities', description: '' },
  ],
  ja: [
    { id: randomUUID(), group: 'benefits', icon: '', title: '各種保険完備', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: '13か月給与', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: '祝日ボーナス', description: '' },
    { id: randomUUID(), group: 'benefits', icon: '', title: 'チームビルディング', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: 'キャリアパス', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: '継続的な学習', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: '実績に基づく昇進', description: '' },
    { id: randomUUID(), group: 'development', icon: '', title: '部門横断的な機会', description: '' },
  ],
};

const TRANSLATIONS = {
  vi: {
    tag: 'People & Culture',
    heading: 'Life at TERACOM',
    subheading: 'Môi trường làm việc năng động, sáng tạo và đầy cơ hội phát triển',
    content: '<p>Tại TERACOM, chúng tôi tin rằng con người là tài sản quý giá nhất. Chúng tôi cam kết xây dựng môi trường làm việc hỗ trợ và trao quyền, nơi mỗi cá nhân được coi trọng, phát huy và được khuyến khích phát triển.</p><p>Đội ngũ của chúng tôi là những chuyên gia đam mê, hợp tác cởi mở và chịu trách nhiệm với công việc. Chúng tôi xây dựng văn hóa doanh nghiệp trên nền tảng tin cậy, chính trực và cải tiến liên tục.</p>',
    items: ITEMS.vi,
  },
  en: {
    tag: 'People & Culture',
    heading: 'Life at TERACOM',
    subheading: 'A dynamic, creative workplace full of growth opportunities',
    content: '<p>At TERACOM, we believe people are our greatest asset. We are committed to building a supportive and empowering workplace where each individual is valued, empowered, and encouraged to grow.</p><p>Our team is made up of passionate professionals who collaborate openly and take ownership of their work. We promote a corporate culture built on trust, integrity, and continuous improvement.</p>',
    items: ITEMS.en,
  },
  ja: {
    tag: 'ピープル & カルチャー',
    heading: 'Life at TERACOM',
    subheading: 'ダイナミックで創造的な、成長機会に満ちた職場環境',
    content: '<p>TERAVOMでは、人材こそが最大の資産であると信じています。すべての個人が尊重され、力を発揮し、成長を促される職場環境を構築することに取り組んでいます。</p><p>私たちのチームは、オープンに協力し合い、仕事に責任を持つ情熱的なプロフェッショナルで構成されています。信頼、誠実さ、継続的な改善に基づく企業文化を推進しています。</p>',
    items: ITEMS.ja,
  },
};

// ─── Seed logic ───────────────────────────────────────────────────────────────

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Database connected. Seeding career section...\n');

  const q = AppDataSource.query.bind(AppDataSource);

  // Fix sequences bị lệch (bảng rename từ page_sections → home_sections)
  await q(`SELECT setval('home_sections_id_seq', COALESCE(MAX(id), 0), true) FROM home_sections`);
  await q(`SELECT setval('home_section_translations_id_seq', COALESCE(MAX(id), 0), true) FROM home_section_translations`);

  // Upsert section
  await q(
    `INSERT INTO home_sections (site_id, section_key, "order", is_active, image, images, created_at, updated_at)
     VALUES ($1, 'careers', 10, true, NULL, '[]', NOW(), NOW())
     ON CONFLICT (site_id, section_key) DO UPDATE SET updated_at = NOW()`,
    [SITE_ID],
  );

  const [{ id: sectionId }] = await q(
    `SELECT id FROM home_sections WHERE site_id = $1 AND section_key = 'careers'`,
    [SITE_ID],
  );
  console.log(`  ✔ Section ready: careers (id=${sectionId})`);

  for (const lang of LANGS) {
    const tData = TRANSLATIONS[lang];
    await q(
      `INSERT INTO home_section_translations (section_id, lang, tag, heading, subheading, content, items)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
       ON CONFLICT (section_id, lang) DO UPDATE SET
         tag = EXCLUDED.tag, heading = EXCLUDED.heading,
         subheading = EXCLUDED.subheading, content = EXCLUDED.content,
         items = EXCLUDED.items`,
      [sectionId, lang, tData.tag, tData.heading, tData.subheading, tData.content, JSON.stringify(tData.items)],
    );
    console.log(`    · Upserted [${lang}]`);
  }

  console.log('\n✅ Career section seed completed successfully!');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
