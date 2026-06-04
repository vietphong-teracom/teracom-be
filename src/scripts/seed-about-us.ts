/**
 * Seed script: khung dữ liệu trang About Us
 *
 * Tạo 4 sections với translations vi/en/ja cho site_id=1.
 * Idempotent — chạy nhiều lần an toàn (upsert theo sectionKey + siteId).
 *
 * Chạy: npm run db:seed:about-us
 */
import 'reflect-metadata';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

const SITE_ID = 1;
const LANGS = ['vi', 'en', 'ja'] as const;
const UPDATE_EXISTING = process.env.ABOUT_US_SEED_UPDATE_EXISTING === 'true';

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

// ─── Data định nghĩa từng section ─────────────────────────────────────────────

const SECTIONS = [
  // ── 1. company-info ────────────────────────────────────────────────────────
  {
    sectionKey: 'company-info',
    order: 1,
    image: null,
    images: null,
    translations: {
      vi: {
        tag: 'Về Teracom',
        heading: 'Thông tin công ty',
        subheading: null,
        body: 'Teracom được thành lập từ năm 2019, định hướng cung cấp các giải pháp công nghệ và tri tuệ nhân tạo (AI) cho doanh nghiệp trong và ngoài nước.',
        items: null,
      },
      en: {
        tag: 'About Teracom',
        heading: 'Company Information',
        subheading: null,
        body: 'Founded in 2019, Teracom is committed to providing technology and artificial intelligence (AI) solutions for businesses domestically and internationally.',
        items: null,
      },
      ja: {
        tag: 'テラコムについて',
        heading: '会社情報',
        subheading: null,
        body: '2019年に設立されたTeracomは、国内外の企業に技術およびAIソリューションを提供することに注力しています。',
        items: null,
      },
    },
  },

  // ── 2. who-we-are ──────────────────────────────────────────────────────────
  {
    sectionKey: 'who-we-are',
    order: 2,
    image: null,
    images: null,
    translations: {
      vi: {
        tag: 'Về chúng tôi',
        heading: 'Chúng tôi là ai',
        subheading: null,
        body: null,
        items: [
          {
            type: 'mission',
            heading: 'Sứ mệnh',
            images: null,
            points: [
              'Cung cấp giải pháp công nghệ tiên tiến, giúp doanh nghiệp chuyển đổi số hiệu quả.',
            ],
          },
          {
            type: 'vision',
            heading: 'Tầm nhìn',
            images: null,
            points: [
              'Trở thành đối tác công nghệ hàng đầu tại Đông Nam Á vào năm 2030.',
            ],
          },
        ],
      },
      en: {
        tag: 'About Us',
        heading: 'Who We Are',
        subheading: null,
        body: null,
        items: [
          {
            type: 'mission',
            heading: 'Mission',
            images: null,
            points: [
              'Providing advanced technology solutions to help businesses transform digitally.',
            ],
          },
          {
            type: 'vision',
            heading: 'Vision',
            images: null,
            points: [
              'To become a leading technology partner in Southeast Asia by 2030.',
            ],
          },
        ],
      },
      ja: {
        tag: '私たちについて',
        heading: '私たちは誰ですか',
        subheading: null,
        body: null,
        items: [
          {
            type: 'mission',
            heading: 'ミッション',
            images: null,
            points: [
              '先進的な技術ソリューションを提供し、企業のデジタル変革を支援します。',
            ],
          },
          {
            type: 'vision',
            heading: 'ビジョン',
            images: null,
            points: [
              '2030年までに東南アジアをリードするテクノロジーパートナーになること。',
            ],
          },
        ],
      },
    },
  },

  // ── 3. values ──────────────────────────────────────────────────────────────
  {
    sectionKey: 'values',
    order: 3,
    image: null,
    images: null,
    translations: {
      vi: {
        tag: 'Giá trị cốt lõi',
        heading: 'Giá trị của chúng tôi',
        subheading: null,
        body: null,
        items: [
          { title: 'Chất lượng', description: 'Cam kết cung cấp sản phẩm và dịch vụ chất lượng cao.' },
          { title: 'Sáng tạo', description: 'Không ngừng đổi mới để tạo ra giá trị vượt trội.' },
          { title: 'Tin cậy', description: 'Xây dựng mối quan hệ bền vững trên nền tảng tin cậy.' },
          { title: 'Hợp tác', description: 'Phát triển cùng nhau thông qua tinh thần đồng đội.' },
        ],
      },
      en: {
        tag: 'Core Values',
        heading: 'Our Values',
        subheading: null,
        body: null,
        items: [
          { title: 'Quality', description: 'Committed to delivering high-quality products and services.' },
          { title: 'Innovation', description: 'Continuously innovating to create outstanding value.' },
          { title: 'Trust', description: 'Building lasting relationships on a foundation of trust.' },
          { title: 'Collaboration', description: 'Growing together through the spirit of teamwork.' },
        ],
      },
      ja: {
        tag: 'コアバリュー',
        heading: '私たちの価値観',
        subheading: null,
        body: null,
        items: [
          { title: '品質', description: '高品質な製品とサービスを提供することに取り組んでいます。' },
          { title: 'イノベーション', description: '卓越した価値を生み出すために継続的に革新します。' },
          { title: '信頼', description: '信頼の基盤の上に持続的な関係を構築します。' },
          { title: 'コラボレーション', description: 'チームワークの精神で共に成長します。' },
        ],
      },
    },
  },

  // ── 4. corporate-locations ─────────────────────────────────────────────────
  {
    sectionKey: 'corporate-locations',
    order: 4,
    image: null,
    images: null,
    translations: {
      vi: {
        tag: 'Mạng lưới toàn cầu',
        heading: 'Các Chi Nhánh Của Teracom',
        subheading: null,
        body: null,
        items: [
          { number: '2', label: 'Chi nhánh tại Việt Nam' },
          { number: '1', label: 'Chi nhánh tại Nhật Bản' },
          { number: '1', label: 'Trung tâm phát triển' },
          { number: '200+', label: 'Chuyên gia' },
        ],
      },
      en: {
        tag: 'Global Network',
        heading: 'Teracom Branches',
        subheading: null,
        body: null,
        items: [
          { number: '2', label: 'Branches in Vietnam' },
          { number: '1', label: 'Branches in Japan' },
          { number: '1', label: 'Development Center' },
          { number: '200+', label: 'Professionals' },
        ],
      },
      ja: {
        tag: 'グローバルネットワーク',
        heading: 'テラコムの拠点',
        subheading: null,
        body: null,
        items: [
          { number: '2', label: 'ベトナムの支店' },
          { number: '1', label: '日本の支店' },
          { number: '1', label: '開発センター' },
          { number: '200+', label: 'プロフェッショナル' },
        ],
      },
    },
  },

  // ── 5. careers (migrated from home-sections) ────────────────────────────────
  {
    sectionKey: 'careers',
    order: 5,
    image: null,
    images: [],
    translations: {
      vi: {
        tag: 'People & Culture',
        heading: 'Life at TERACOM',
        subheading: 'Môi trường làm việc năng động, sáng tạo và đầy cơ hội phát triển',
        body: '<p>Tại TERACOM, chúng tôi tin rằng con người là tài sản quý giá nhất. Chúng tôi cam kết xây dựng môi trường làm việc hỗ trợ và trao quyền, nơi mỗi cá nhân được coi trọng, phát huy và được khuyến khích phát triển.</p><p>Đội ngũ của chúng tôi là những chuyên gia đam mê, hợp tác cởi mở và chịu trách nhiệm với công việc. Chúng tôi xây dựng văn hóa doanh nghiệp trên nền tảng tin cậy, chính trực và cải tiến liên tục.</p>',
        items: [
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Bảo hiểm đầy đủ', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Lương Hàng 13', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Thưởng ngày lễ', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Team Building', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Lộ trình nghề nghiệp', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Học tập liên tục', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Thăng tiến theo năng lực', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Cơ hội đa phòng ban', description: '' },
        ],
      },
      en: {
        tag: 'People & Culture',
        heading: 'Life at TERACOM',
        subheading: 'A dynamic, creative workplace full of growth opportunities',
        body: '<p>At TERACOM, we believe people are our greatest asset. We are committed to building a supportive and empowering workplace where each individual is valued, empowered, and encouraged to grow.</p><p>Our team is made up of passionate professionals who collaborate openly and take ownership of their work. We promote a corporate culture built on trust, integrity, and continuous improvement.</p>',
        items: [
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Full Insurance', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: '13th Month Salary', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Holiday Bonus', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'Team Building', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Career Path', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Continuous Learning', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Performance-Based Advancement', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'Cross-Functional Opportunities', description: '' },
        ],
      },
      ja: {
        tag: 'ピープル & カルチャー',
        heading: 'Life at TERACOM',
        subheading: 'ダイナミックで創造的な、成長機会に満ちた職場環境',
        body: '<p>TERAVOMでは、人材こそが最大の資産であると信じています。すべての個人が尊重され、力を発揮し、成長を促される職場環境を構築することに取り組んでいます。</p><p>私たちのチームは、オープンに協力し合い、仕事に責任を持つ情熱的なプロフェッショナルで構成されています。信頼、誠実さ、継続的な改善に基づく企業文化を推進しています。</p>',
        items: [
          { id: randomUUID(), group: 'benefits', icon: '', title: '各種保険完備', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: '13か月給与', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: '祝日ボーナス', description: '' },
          { id: randomUUID(), group: 'benefits', icon: '', title: 'チームビルディング', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: 'キャリアパス', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: '継続的な学習', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: '実績に基づく昇進', description: '' },
          { id: randomUUID(), group: 'development', icon: '', title: '部門横断的な機会', description: '' },
        ],
      },
    },
  },

  // 6. home-page
  {
    sectionKey: 'home-page',
    order: 6,
    image: null,
    images: [],
    translations: {
      vi: {
        tag: 'Home Page',
        heading: 'Home Page',
        subheading: null,
        body: null,
        items: null,
      },
      en: {
        tag: 'Home Page',
        heading: 'Home Page',
        subheading: null,
        body: null,
        items: null,
      },
      ja: {
        tag: 'Home Page',
        heading: 'Home Page',
        subheading: null,
        body: null,
        items: null,
      },
    },
  },
];

// ─── Seed logic ───────────────────────────────────────────────────────────────

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Database connected. Seeding About Us sections...\n');

  const sectionRepo = AppDataSource.getRepository('about_sections');
  const translationRepo = AppDataSource.getRepository('about_section_translations');

  for (const def of SECTIONS) {
    // Upsert section (unique: siteId + sectionKey)
    let section = await sectionRepo.findOne({
      where: { siteId: SITE_ID, sectionKey: def.sectionKey },
    });

    if (!section) {
      section = sectionRepo.create({
        siteId: SITE_ID,
        sectionKey: def.sectionKey,
        image: def.image ?? null,
        images: def.images,
        order: def.order,
        isActive: true,
      });
      section = await sectionRepo.save(section);
      console.log(`  ✚ Created section: ${def.sectionKey}`);
    } else {
      console.log(
        UPDATE_EXISTING
          ? `  ~ Section exists: ${def.sectionKey} - updating translations`
          : `  ~ Section exists: ${def.sectionKey} - keeping existing data`,
      );
    }

    // Upsert translations
    for (const lang of LANGS) {
      const tData = def.translations[lang];
      const existing = await translationRepo.findOne({
        where: { sectionId: section.id, lang },
      });

      if (existing) {
        if (!UPDATE_EXISTING) {
          console.log(`    · Kept [${lang}]`);
          continue;
        }

        Object.assign(existing, {
          tag: tData.tag,
          heading: tData.heading,
          subheading: tData.subheading,
          body: tData.body,
          items: tData.items,
        });
        await translationRepo.save(existing);
        console.log(`    · Updated [${lang}]`);
      } else {
        await translationRepo.save(
          translationRepo.create({
            sectionId: section.id,
            lang,
            tag: tData.tag,
            heading: tData.heading,
            subheading: tData.subheading,
            body: tData.body,
            items: tData.items,
          }),
        );
        console.log(`    · Created [${lang}]`);
      }
    }
  }

  console.log('\n✅ About Us seed completed successfully!');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
