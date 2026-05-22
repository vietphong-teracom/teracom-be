import { DataSource } from 'typeorm';
import { join } from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

async function seed() {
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
  console.log('🌱 Database connected. Seeding service groups...');

  const groupRepo = ds.getRepository('service_groups');
  const transRepo = ds.getRepository('service_group_translations');

  const siteId = parseInt(process.env.DEFAULT_SITE_ID || '1', 10);

  const groups = [
    {
      slug: 'software-development',
      icon: null,
      order: 1,
      translations: [
        { lang: 'vi', name: 'Dịch vụ phát triển phần mềm', description: null },
        { lang: 'en', name: 'Software Development', description: null },
        { lang: 'ja', name: 'ソフトウェア開発サービス', description: null },
      ],
    },
    {
      slug: 'digital-technology',
      icon: null,
      order: 2,
      translations: [
        { lang: 'vi', name: 'Công nghệ số', description: null },
        { lang: 'en', name: 'Digital Technology', description: null },
        { lang: 'ja', name: 'デジタルテクノロジー', description: null },
      ],
    },
    {
      slug: 'development-offshore',
      icon: null,
      order: 3,
      translations: [
        { lang: 'vi', name: 'Development Offshore', description: null },
        { lang: 'en', name: 'Development Offshore', description: null },
        { lang: 'ja', name: 'オフショア開発', description: null },
      ],
    },
    {
      slug: 'digital-transformation',
      icon: null,
      order: 4,
      translations: [
        { lang: 'vi', name: 'Chuyển đổi số', description: null },
        { lang: 'en', name: 'Digital Transformation', description: null },
        { lang: 'ja', name: 'デジタルトランスフォーメーション', description: null },
      ],
    },
  ];

  for (const g of groups) {
    // upsert group by siteId + slug (entity props: siteId)
    let existing = await groupRepo.findOne({ where: { siteId: siteId, slug: g.slug }, withDeleted: true } as any);
    if (existing) {
      // restore if soft-deleted
      existing = Object.assign(existing, { icon: g.icon, order: g.order, deletedAt: null });
      await groupRepo.save(existing);
      console.log(`Updated group ${g.slug}`);
    } else {
      const created = await groupRepo.save({ siteId: siteId, slug: g.slug, icon: g.icon, order: g.order } as any);
      existing = created;
      console.log(`Created group ${g.slug}`);
    }

    // upsert translations (entity props: groupId)
    for (const t of g.translations) {
      const existsT = await transRepo.findOne({ where: { groupId: existing.id, lang: t.lang }, withDeleted: true } as any);
      if (existsT) {
        Object.assign(existsT, { name: t.name, description: t.description, deletedAt: null });
        await transRepo.save(existsT);
      } else {
        await transRepo.save({ groupId: existing.id, lang: t.lang, name: t.name, description: t.description } as any);
      }
    }
  }

  console.log('✅ Service groups seeded.');
  await ds.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
