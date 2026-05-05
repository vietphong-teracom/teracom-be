/**
 * Seed script: dữ liệu chi nhánh công ty Teracom
 *
 * Tạo 2 chi nhánh (Việt Nam, Nhật Bản) với translations vi/en/ja cho site_id=1.
 * Idempotent — chạy nhiều lần an toàn (upsert theo country + siteId).
 *
 * Chạy: npm run db:seed:branches
 */
import 'reflect-metadata';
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
  database: process.env.DB_NAME || 'greentalk_claudebuild',
  username: process.env.DB_USERNAME || 'greentalk',
  password: process.env.DB_PASSWORD || '',
  entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
  synchronize: false,
  logging: false,
});

// ─── Data định nghĩa từng chi nhánh ──────────────────────────────────────────

const BRANCHES = [
  // ── 1. Chi nhánh Việt Nam ─────────────────────────────────────────────────
  {
    country: 'vi',
    foundedAt: '12/2019',
    employeeCount: 200,
    order: 1,
    translations: {
      vi: {
        name: 'TERACOM.,JSC',
        address:
          '03rd & 06th Floor, ATS Building. 252 Hoang Quoc Viet Street, Nghia Do Ward, Ha Noi',
        ceoName: 'CEO Đỗ Khắc Duyệt',
        businessAreas:
          'Phát triển phần mềm, dịch vụ và sản phẩm liên quan AI\nCông việc liên quan đến CNTT và các dịch vụ nhận ủy thác, gia công phần mềm(outsourcing) liên quan\nCung cấp giải pháp và hỗ trợ phát triển chuyển đổi số',
        subBranch: ['No.25T2, Hoang Dao Thuy Street, Thanh Xuan Ward, Ha Noi'],
      },
      en: {
        name: 'TERACOM.,JSC',
        address:
          '03rd & 06th Floor, ATS Building. 252 Hoang Quoc Viet Street, Nghia Do Ward, Ha Noi',
        ceoName: 'CEO Do Khac Duyet',
        businessAreas:
          'Software development, AI-related services and products\nIT-related services, outsourcing and software subcontracting\nProviding solutions and supporting digital transformation',
        subBranch: ['No.25T2, Hoang Dao Thuy Street, Thanh Xuan Ward, Ha Noi'],
      },
      ja: {
        name: 'TERACOM.,JSC',
        address:
          '03rd & 06th Floor, ATS Building. 252 Hoang Quoc Viet Street, Nghia Do Ward, Ha Noi',
        ceoName: 'CEO ドー・クアック・ズェット',
        businessAreas:
          'ソフトウェア開発、AI関連サービスおよび製品\nIT関連業務、アウトソーシングおよびソフトウェア受託開発\nデジタルトランスフォーメーションのためのソリューション提供とサポート',
        subBranch: ['No.25T2, Hoang Dao Thuy Street, Thanh Xuan Ward, Ha Noi'],
      },
    },
  },

  // ── 2. Chi nhánh Nhật Bản ────────────────────────────────────────────────
  {
    country: 'ja',
    foundedAt: '3/2026',
    employeeCount: 10,
    order: 2,
    translations: {
      vi: {
        name: 'TERACOM Japan Co., Ltd',
        address:
          '8th floor Shin Kokusai Building, 3-4-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005 Japan',
        ceoName: 'CEO Nguyễn Huy Sơn',
        businessAreas:
          'Phát triển phần mềm, dịch vụ và sản phẩm liên quan AI\nCông việc liên quan đến CNTT và các dịch vụ nhận ủy thác, gia công phần mềm(outsourcing) liên quan\nCung cấp giải pháp và hỗ trợ phát triển chuyển đổi số',
        subBranch: null,
      },
      en: {
        name: 'TERACOM Japan Co., Ltd',
        address:
          '8th floor Shin Kokusai Building, 3-4-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005 Japan',
        ceoName: 'CEO Nguyen Huy Son',
        businessAreas:
          'Software development, AI-related services and products\nIT-related services, outsourcing and software subcontracting\nProviding solutions and supporting digital transformation',
        subBranch: null,
      },
      ja: {
        name: 'TERACOM Japan Co., Ltd',
        address:
          '〒100-0005 東京都千代田区丸の内3-4-1 新国際ビル8階',
        ceoName: 'CEO グエン・フイ・ソン',
        businessAreas:
          'ソフトウェア開発、AI関連サービスおよび製品\nIT関連業務、アウトソーシングおよびソフトウェア受託開発\nデジタルトランスフォーメーションのためのソリューション提供とサポート',
        subBranch: null,
      },
    },
  },
];

// ─── Seed logic ───────────────────────────────────────────────────────────────

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Database connected. Seeding Branches...\n');

  const branchRepo = AppDataSource.getRepository('branches');
  const translationRepo = AppDataSource.getRepository('branch_translations');

  for (const def of BRANCHES) {
    // Upsert branch (unique: siteId + country)
    let branch = await branchRepo.findOne({
      where: { siteId: SITE_ID, country: def.country },
    });

    if (!branch) {
      branch = branchRepo.create({
        siteId: SITE_ID,
        country: def.country,
        foundedAt: def.foundedAt,
        employeeCount: def.employeeCount,
        order: def.order,
        isActive: true,
      });
      branch = await branchRepo.save(branch);
      console.log(`  ✚ Created branch: ${def.country} (${def.foundedAt})`);
    } else {
      await branchRepo.update(branch.id, {
        foundedAt: def.foundedAt,
        employeeCount: def.employeeCount,
        order: def.order,
      });
      console.log(`  ~ Branch exists: ${def.country} — updating`);
    }

    // Upsert translations
    for (const lang of LANGS) {
      const tData = def.translations[lang];
      const existing = await translationRepo.findOne({
        where: { branchId: branch.id, lang },
      });

      if (existing) {
        Object.assign(existing, tData);
        await translationRepo.save(existing);
        console.log(`    · Updated [${lang}]`);
      } else {
        await translationRepo.save(
          translationRepo.create({
            branchId: branch.id,
            lang,
            ...tData,
          }),
        );
        console.log(`    · Created [${lang}]`);
      }
    }
  }

  console.log('\n✅ Branches seed completed successfully!');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
