/**
 * Patch script: điền đầy đủ business_areas cho branch id=3 (Hà Nội HQ) và id=4 (Tokyo Office).
 * Các bản ghi này có business_areas bị cụt ("...") hoặc null.
 *
 * Chạy: npm run db:patch:branches
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || '125.212.225.148',
  port: parseInt(process.env.DB_PORT || '5342', 10),
  database: process.env.DB_NAME || 'greentalk_claudebuild',
  username: process.env.DB_USERNAME || 'greentalk',
  password: process.env.DB_PASSWORD || '',
  entities: [],
  synchronize: false,
  logging: false,
});

const BUSINESS_AREAS = {
  vi: 'Phát triển phần mềm, dịch vụ và sản phẩm liên quan AI\nCông việc liên quan đến CNTT và các dịch vụ nhận ủy thác, gia công phần mềm(outsourcing) liên quan\nCung cấp giải pháp và hỗ trợ phát triển chuyển đổi số',
  en: 'Software development, AI-related services and products\nIT-related services, outsourcing and software subcontracting\nProviding solutions and supporting digital transformation',
  ja: 'ソフトウェア開発、AI関連サービスおよび製品\nIT関連業務、アウトソーシングおよびソフトウェア受託開発\nデジタルトランスフォーメーションのためのソリューション提供とサポート',
};

async function patch() {
  await AppDataSource.initialize();
  console.log('🔧 Patching branch_translations business_areas...\n');

  // branch id=3 (Hanoi HQ) và id=4 (Tokyo Office)
  const BRANCH_IDS = [3, 4];

  for (const branchId of BRANCH_IDS) {
    for (const lang of ['vi', 'en', 'ja'] as const) {
      const result = await AppDataSource.query(
        `UPDATE branch_translations
         SET business_areas = $1
         WHERE branch_id = $2 AND lang = $3`,
        [BUSINESS_AREAS[lang], branchId, lang],
      );
      const updated = result[1] ?? 0;
      console.log(`  branch ${branchId} [${lang}] → ${updated} row(s) updated`);
    }
  }

  console.log('\n✅ Patch completed!');
  await AppDataSource.destroy();
}

patch().catch((err) => {
  console.error('❌ Patch failed:', err);
  process.exit(1);
});
