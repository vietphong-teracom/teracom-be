import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { join } from 'path';

dotenv.config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
  synchronize: false,
  logging: false,
});

interface TranslationSeed {
  slug: string;
  lang: string;
  name: string;
  shortDescription?: string;
  metaTitle?: string;
  metaDescription?: string;
}

const translations: TranslationSeed[] = [
  { slug: 'data-integration-management', lang: 'vi', name: 'Tích hợp và quản lý dữ liệu' },
  { slug: 'data-integration-management', lang: 'en', name: 'Data Integration and Management' },
  { slug: 'data-integration-management', lang: 'ja', name: 'データ統合・管理' },
  { slug: 'smart-operation-center', lang: 'vi', name: 'Trung tâm điều hành thông minh' },
  { slug: 'smart-operation-center', lang: 'en', name: 'Smart Operation Center' },
  { slug: 'smart-operation-center', lang: 'ja', name: 'スマートオペレーションセンター' },
  { slug: 'infrastructure-monitoring', lang: 'vi', name: 'Giám sát hạ tầng' },
  { slug: 'infrastructure-monitoring', lang: 'en', name: 'Infrastructure Monitoring' },
  { slug: 'infrastructure-monitoring', lang: 'ja', name: 'インフラ監視' },
  { slug: 'process-management', lang: 'vi', name: 'Quản lý quy trình' },
  { slug: 'process-management', lang: 'en', name: 'Process Management' },
  { slug: 'process-management', lang: 'ja', name: 'プロセス管理' },
  { slug: 'advanced-data-analytics', lang: 'vi', name: 'Phân tích dữ liệu nâng cao' },
  { slug: 'advanced-data-analytics', lang: 'en', name: 'Advanced Data Analytics' },
  { slug: 'advanced-data-analytics', lang: 'ja', name: '高度データ分析' },
  { slug: 'reporting-security', lang: 'vi', name: 'Báo cáo và bảo mật' },
  { slug: 'reporting-security', lang: 'en', name: 'Reporting and Security' },
  { slug: 'reporting-security', lang: 'ja', name: 'レポートとセキュリティ' },
  {
    slug: 'tong-the-ioc',
    lang: 'vi',
    name: 'Tổng thể IOC',
    shortDescription:
      'Giải pháp IOC kết nối dữ liệu, giám sát thời gian thực và hỗ trợ ra quyết định thông minh.',
    metaTitle: 'Giải pháp Tổng thể IOC | Teracom',
    metaDescription:
      'Giải pháp IOC giúp hiện đại hóa quản lý, giám sát và điều hành cho cơ quan nhà nước.',
  },
];

async function restore(): Promise<void> {
  await dataSource.initialize();

  await dataSource.transaction(async (manager) => {
    for (const translation of translations) {
      const solutions = await manager.query(
        `SELECT id FROM solutions
         WHERE site_id = $1 AND slug = $2 AND deleted_at IS NULL
         LIMIT 1`,
        [1, translation.slug],
      );

      if (!solutions.length) {
        throw new Error(`Solution not found: ${translation.slug}`);
      }

      await manager.query(
        `INSERT INTO solution_translations
           (solution_id, lang, name, short_description, meta_title, meta_description)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (solution_id, lang) DO UPDATE SET
           name = EXCLUDED.name,
           short_description = EXCLUDED.short_description,
           meta_title = EXCLUDED.meta_title,
           meta_description = EXCLUDED.meta_description,
           updated_at = now()`,
        [
          solutions[0].id,
          translation.lang,
          translation.name,
          translation.shortDescription ?? null,
          translation.metaTitle ?? null,
          translation.metaDescription ?? null,
        ],
      );
    }
  });

  console.log(`Restored ${translations.length} solution translations.`);
}

restore()
  .finally(() => dataSource.destroy())
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
