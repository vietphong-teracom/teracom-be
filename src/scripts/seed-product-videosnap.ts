/**
 * Seed script: Product Videosnap
 *
 * Tạo product videosnap với 5 sections (hero, intro, challenges, solution, value)
 * kèm translations vi/en/ja cho site_id=1.
 * Idempotent — chạy nhiều lần an toàn (upsert theo slug + siteId / sectionId + lang).
 *
 * Chạy: npm run db:seed:product-videosnap
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';
import { randomUUID } from 'crypto';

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

// ─── Product ──────────────────────────────────────────────────────────────────

const PRODUCT = {
  slug: 'videosnap',
  thumbnail: '',
  status: 'published',
  order: 1,
  translations: {
    vi: { name: 'Videosnap', metaTitle: 'Videosnap — Giải pháp giám sát video thông minh', metaDescription: 'Videosnap là nền tảng giám sát và phân tích video AI giúp doanh nghiệp nâng cao an ninh, tối ưu vận hành.' },
    en: { name: 'Videosnap', metaTitle: 'Videosnap — Intelligent Video Surveillance Solution', metaDescription: 'Videosnap is an AI-powered video monitoring and analytics platform helping businesses enhance security and optimize operations.' },
    ja: { name: 'Videosnap', metaTitle: 'Videosnap — インテリジェント映像監視ソリューション', metaDescription: 'VideosnapはAIを活用した映像監視・分析プラットフォームで、企業のセキュリティ強化と業務効率化を支援します。' },
  },
};

// ─── Sections ─────────────────────────────────────────────────────────────────

const SECTIONS = [
  // ── 1. hero ─────────────────────────────────────────────────────────────────
  {
    key: 'hero',
    order: 0,
    isActive: true,
    image: '',
    images: null,
    video: null,
    translations: {
      vi: {
        tag: null,
        title: 'Videosnap',
        description: 'Nền tảng giám sát và phân tích video thông minh, ứng dụng AI nhận diện hành vi bất thường theo thời gian thực — bảo vệ toàn diện cho doanh nghiệp của bạn.',
        ctaLabel: 'Liên hệ ngay',
        ctaUrl: '/lien-he',
        content: null,
        items: [],
      },
      en: {
        tag: null,
        title: 'Videosnap',
        description: 'An intelligent video surveillance and analytics platform using AI to detect abnormal behavior in real time — comprehensive protection for your business.',
        ctaLabel: 'Contact Us',
        ctaUrl: '/contact',
        content: null,
        items: [],
      },
      ja: {
        tag: null,
        title: 'Videosnap',
        description: 'AIを活用したリアルタイムの異常行動検知による映像監視・分析プラットフォーム — あなたのビジネスを包括的に保護します。',
        ctaLabel: 'お問い合わせ',
        ctaUrl: '/contact',
        content: null,
        items: [],
      },
    },
  },

  // ── 2. intro ─────────────────────────────────────────────────────────────────
  {
    key: 'intro',
    order: 1,
    isActive: true,
    image: null,
    images: ['', '', ''],
    video: null,
    translations: {
      vi: {
        tag: 'TỔNG QUAN',
        title: 'Hãy Biết Về Videosnap',
        description: 'Videosnap được phát triển bởi đội ngũ kỹ sư AI của Teracom, tích hợp công nghệ thị giác máy tính tiên tiến giúp doanh nghiệp giám sát, phân tích và phản ứng kịp thời với mọi sự cố.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'stat', title: '100,000+', description: 'Camera được kết nối' },
          { id: randomUUID(), type: 'stat', title: '22,383', description: 'Sự kiện xử lý mỗi ngày' },
          { id: randomUUID(), type: 'stat', title: '99%', description: 'Độ chính xác nhận diện' },
        ],
      },
      en: {
        tag: 'OVERVIEW',
        title: 'Get to Know Videosnap',
        description: 'Developed by Teracom\'s AI engineering team, Videosnap integrates advanced computer vision technology to help businesses monitor, analyze, and respond to incidents in real time.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'stat', title: '100,000+', description: 'Connected Cameras' },
          { id: randomUUID(), type: 'stat', title: '22,383', description: 'Events Processed Daily' },
          { id: randomUUID(), type: 'stat', title: '99%', description: 'Recognition Accuracy' },
        ],
      },
      ja: {
        tag: '概要',
        title: 'Videosnapについて',
        description: 'TeracomのAIエンジニアチームが開発したVideosnapは、高度なコンピュータビジョン技術を統合し、企業がリアルタイムで監視・分析・対応できるよう支援します。',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'stat', title: '100,000+', description: '接続カメラ数' },
          { id: randomUUID(), type: 'stat', title: '22,383', description: '1日あたりの処理イベント数' },
          { id: randomUUID(), type: 'stat', title: '99%', description: '認識精度' },
        ],
      },
    },
  },

  // ── 3. challenges ────────────────────────────────────────────────────────────
  {
    key: 'challenges',
    order: 2,
    isActive: true,
    image: null,
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'THÁCH THỨC',
        title: 'Tác Bạch Mà Người Dùng Gặp Phải',
        description: 'Các doanh nghiệp hiện đại đang đối mặt với nhiều thách thức trong việc quản lý hệ thống giám sát truyền thống.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-eye-off', title: 'Mù quáng về sự cố', description: 'Không phát hiện kịp thời các hành vi bất thường, dẫn đến tổn thất nghiêm trọng.' },
          { id: randomUUID(), type: 'card', icon: 'icon-clock', title: 'Xử lý thủ công chậm', description: 'Nhân viên bảo vệ phải theo dõi hàng chục màn hình cùng lúc, dễ bỏ sót sự cố.' },
          { id: randomUUID(), type: 'card', icon: 'icon-database', title: 'Dữ liệu không được khai thác', description: 'Hàng terabyte video lưu trữ nhưng không có công cụ phân tích để tạo ra giá trị.' },
          { id: randomUUID(), type: 'card', icon: 'icon-shield-off', title: 'Rủi ro an ninh cao', description: 'Hệ thống cũ không tích hợp AI, phản ứng chậm trước các mối đe dọa an ninh mới.' },
        ],
      },
      en: {
        tag: 'CHALLENGES',
        title: 'Pain Points Users Face',
        description: 'Modern businesses face multiple challenges in managing traditional surveillance systems.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-eye-off', title: 'Blind to Incidents', description: 'Failure to detect abnormal behavior in time leads to serious losses.' },
          { id: randomUUID(), type: 'card', icon: 'icon-clock', title: 'Slow Manual Processing', description: 'Security staff must monitor dozens of screens simultaneously, making it easy to miss incidents.' },
          { id: randomUUID(), type: 'card', icon: 'icon-database', title: 'Untapped Video Data', description: 'Terabytes of stored video with no analytical tools to generate value.' },
          { id: randomUUID(), type: 'card', icon: 'icon-shield-off', title: 'High Security Risks', description: 'Legacy systems without AI integration respond slowly to emerging security threats.' },
        ],
      },
      ja: {
        tag: '課題',
        title: 'ユーザーが直面する問題',
        description: '現代の企業は従来の監視システムの管理において多くの課題に直面しています。',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-eye-off', title: 'インシデントの見逃し', description: '異常行動をタイムリーに検出できず、深刻な損失につながります。' },
          { id: randomUUID(), type: 'card', icon: 'icon-clock', title: '手動処理の遅延', description: 'セキュリティスタッフが多数の画面を同時監視するため、インシデントを見逃しやすい。' },
          { id: randomUUID(), type: 'card', icon: 'icon-database', title: '未活用の映像データ', description: '大量の映像が保存されているが、価値を生み出す分析ツールがない。' },
          { id: randomUUID(), type: 'card', icon: 'icon-shield-off', title: '高いセキュリティリスク', description: 'AI統合のないレガシーシステムは新たなセキュリティ脅威への対応が遅い。' },
        ],
      },
    },
  },

  // ── 4. solution ──────────────────────────────────────────────────────────────
  {
    key: 'solution',
    order: 3,
    isActive: true,
    image: '',
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'GIẢI PHÁP',
        title: 'Giải Pháp Của Videosnap',
        description: 'Videosnap ứng dụng AI và thị giác máy tính để tự động hoá toàn bộ quy trình giám sát — từ phát hiện, cảnh báo đến phân tích báo cáo.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Nhận diện khuôn mặt & biển số xe theo thời gian thực' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Cảnh báo tức thì qua app, email, SMS khi phát hiện sự cố' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Phân tích hành vi đám đông — phát hiện xâm nhập, bạo lực, đám đông bất thường' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Dashboard thống kê trực quan theo ngày/tuần/tháng' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Tích hợp dễ dàng với hệ thống camera IP hiện có' },
        ],
      },
      en: {
        tag: 'SOLUTION',
        title: 'Videosnap\'s Solution',
        description: 'Videosnap leverages AI and computer vision to automate the entire surveillance workflow — from detection and alerting to reporting and analytics.',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Real-time face recognition & license plate detection' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Instant alerts via app, email, and SMS on incident detection' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Crowd behavior analysis — intrusion, violence, and crowd anomaly detection' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Visual analytics dashboard by day/week/month' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Seamless integration with existing IP camera systems' },
        ],
      },
      ja: {
        tag: 'ソリューション',
        title: 'Videosnapのソリューション',
        description: 'VideosnapはAIとコンピュータビジョンを活用し、検知・アラート・レポートまで監視ワークフロー全体を自動化します。',
        ctaLabel: null,
        ctaUrl: null,
        content: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'リアルタイム顔認識とナンバープレート検出' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'インシデント検知時のアプリ・メール・SMS即時アラート' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '群衆行動分析 — 侵入・暴力・異常群衆の検出' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '日次/週次/月次のビジュアル分析ダッシュボード' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '既存のIPカメラシステムとのシームレスな統合' },
        ],
      },
    },
  },

  // ── 5. value ─────────────────────────────────────────────────────────────────
  {
    key: 'value',
    order: 4,
    isActive: true,
    image: '',
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'GIÁ TRỊ',
        title: 'Giá Trị Videosnap',
        description: null,
        ctaLabel: 'Liên hệ tư vấn',
        ctaUrl: '/lien-he',
        content: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: 'Giảm chi phí nhân sự bảo vệ', description: 'Tự động hoá giám sát giúp giảm đến 60% chi phí vận hành hệ thống an ninh.' },
          { id: randomUUID(), type: 'numbered', title: 'Tăng tốc độ phản ứng sự cố', description: 'Cảnh báo tức thì giúp đội ngũ xử lý sự cố nhanh hơn 10 lần so với phương pháp thủ công.' },
          { id: randomUUID(), type: 'numbered', title: 'Dữ liệu thông minh cho quyết định kinh doanh', description: 'Phân tích hành vi khách hàng, lưu lượng người — nền tảng cho chiến lược bán lẻ và vận hành.' },
          { id: randomUUID(), type: 'numbered', title: 'Mở rộng dễ dàng theo quy mô', description: 'Kiến trúc cloud-native hỗ trợ từ vài camera đến hàng nghìn điểm giám sát trên toàn quốc.' },
        ],
      },
      en: {
        tag: 'VALUE',
        title: 'Videosnap\'s Value',
        description: null,
        ctaLabel: 'Get a Consultation',
        ctaUrl: '/contact',
        content: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: 'Reduce Security Personnel Costs', description: 'Automated surveillance reduces security operation costs by up to 60%.' },
          { id: randomUUID(), type: 'numbered', title: 'Faster Incident Response', description: 'Instant alerts help teams respond to incidents 10x faster than manual methods.' },
          { id: randomUUID(), type: 'numbered', title: 'Smart Data for Business Decisions', description: 'Analyze customer behavior and foot traffic — a foundation for retail and operations strategy.' },
          { id: randomUUID(), type: 'numbered', title: 'Effortless Scaling', description: 'Cloud-native architecture supports from a few cameras to thousands of monitoring points nationwide.' },
        ],
      },
      ja: {
        tag: '価値',
        title: 'Videosnapの価値',
        description: null,
        ctaLabel: 'コンサルティングのご相談',
        ctaUrl: '/contact',
        content: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: 'セキュリティ人件費の削減', description: '監視の自動化により、セキュリティ運用コストを最大60%削減します。' },
          { id: randomUUID(), type: 'numbered', title: 'インシデント対応速度の向上', description: '即時アラートにより、手動対応と比べて10倍速くインシデントに対応できます。' },
          { id: randomUUID(), type: 'numbered', title: 'ビジネス意思決定のためのスマートデータ', description: '顧客行動や来客数の分析 — 小売・運営戦略の基盤となります。' },
          { id: randomUUID(), type: 'numbered', title: '容易なスケールアップ', description: 'クラウドネイティブアーキテクチャで数台から全国数千拠点まで対応可能。' },
        ],
      },
    },
  },
];

// ─── Seed logic ───────────────────────────────────────────────────────────────

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Database connected. Seeding Product: Videosnap...\n');

  const productRepo = AppDataSource.getRepository('products');
  const productTransRepo = AppDataSource.getRepository('product_translations');
  const sectionRepo = AppDataSource.getRepository('product_sections');
  const sectionTransRepo = AppDataSource.getRepository('product_section_translations');

  // Upsert product
  let product = await productRepo.findOne({ where: { siteId: SITE_ID, slug: PRODUCT.slug } });
  if (!product) {
    product = productRepo.create({
      siteId: SITE_ID,
      slug: PRODUCT.slug,
      thumbnail: PRODUCT.thumbnail,
      status: PRODUCT.status,
      order: PRODUCT.order,
    });
    product = await productRepo.save(product);
    console.log(`  ✚ Created product: ${PRODUCT.slug} (id=${product.id})`);
  } else {
    console.log(`  ~ Product exists: ${PRODUCT.slug} (id=${product.id}) — skipping`);
  }

  // Upsert product translations
  for (const lang of LANGS) {
    const t = PRODUCT.translations[lang];
    const existing = await productTransRepo.findOne({ where: { productId: product.id, lang } });
    if (existing) {
      Object.assign(existing, t);
      await productTransRepo.save(existing);
      console.log(`    · Updated product translation [${lang}]`);
    } else {
      await productTransRepo.save(productTransRepo.create({ ...t, productId: product.id, lang }));
      console.log(`    · Created product translation [${lang}]`);
    }
  }

  // Upsert sections
  for (const def of SECTIONS) {
    let section = await sectionRepo.findOne({ where: { productId: product.id, key: def.key } });
    if (!section) {
      section = sectionRepo.create({
        productId: product.id,
        key: def.key,
        order: def.order,
        isActive: def.isActive,
        image: def.image,
        images: def.images,
        video: def.video,
      });
      section = await sectionRepo.save(section);
      console.log(`\n  ✚ Created section: ${def.key} (id=${section.id})`);
    } else {
      console.log(`\n  ~ Section exists: ${def.key} (id=${section.id}) — updating translations only`);
    }

    // Upsert section translations
    for (const lang of LANGS) {
      const t = def.translations[lang];
      const existing = await sectionTransRepo.findOne({ where: { sectionId: section.id, lang } });
      if (existing) {
        Object.assign(existing, {
          tag: t.tag,
          title: t.title,
          description: t.description,
          ctaLabel: t.ctaLabel,
          ctaUrl: t.ctaUrl,
          content: t.content,
          items: t.items,
        });
        await sectionTransRepo.save(existing);
        console.log(`    · Updated section translation [${lang}]`);
      } else {
        await sectionTransRepo.save(
          sectionTransRepo.create({
            sectionId: section.id,
            lang,
            tag: t.tag,
            title: t.title,
            description: t.description,
            ctaLabel: t.ctaLabel,
            ctaUrl: t.ctaUrl,
            content: t.content,
            items: t.items,
          }),
        );
        console.log(`    · Created section translation [${lang}]`);
      }
    }
  }

  console.log('\n✅ Videosnap product seed completed successfully!');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
