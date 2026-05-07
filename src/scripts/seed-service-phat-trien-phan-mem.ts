/**
 * Seed script: Service — Phát triển phần mềm
 *
 * Tạo service với 6 blocks (hero, overview, features, process, why-us, technologies)
 * kèm translations vi/en/ja cho site_id=1.
 * Idempotent — chạy nhiều lần an toàn.
 *
 * Chạy: npm run db:seed:service-ptpm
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

// ─── Service ─────────────────────────────────────────────────────────────────

const SERVICE = {
  slug: 'phat-trien-phan-mem',
  thumbnail: '',
  icon: '',
  status: 'published',
  order: 1,
  translations: {
    vi: { name: 'Phát triển phần mềm', shortDescription: 'Giải pháp phần mềm tùy chỉnh theo quy trình và nghiệp vụ doanh nghiệp.', metaTitle: 'Phát triển phần mềm — Teracom', metaDescription: 'Teracom cung cấp dịch vụ phát triển phần mềm tùy chỉnh: web app, mobile app, hệ thống quản lý doanh nghiệp.' },
    en: { name: 'Software Development', shortDescription: 'Custom software solutions tailored to your business processes and operations.', metaTitle: 'Software Development — Teracom', metaDescription: 'Teracom provides custom software development services: web apps, mobile apps, enterprise management systems.' },
    ja: { name: 'ソフトウェア開発', shortDescription: 'ビジネスプロセスと業務に合わせたカスタムソフトウェアソリューション。', metaTitle: 'ソフトウェア開発 — Teracom', metaDescription: 'Teracomはカスタムソフトウェア開発サービスを提供しています：Webアプリ、モバイルアプリ、基幹業務システム。' },
  },
};

// ─── Blocks ───────────────────────────────────────────────────────────────────

const BLOCKS = [
  // ── 1. hero ──────────────────────────────────────────────────────────────────
  {
    blockKey: 'hero',
    order: 0,
    isActive: true,
    image: '',
    images: null,
    video: null,
    translations: {
      vi: {
        tag: null,
        title: 'Phát Triển Phần Mềm',
        description: 'Từ ý tưởng đến sản phẩm — Teracom đồng hành cùng doanh nghiệp xây dựng phần mềm tùy chỉnh, hiệu suất cao, bảo mật và dễ mở rộng.',
        content: null, ctaLabel: 'Tư vấn miễn phí', ctaUrl: '/lien-he', items: [],
      },
      en: {
        tag: null,
        title: 'Software Development',
        description: 'From idea to product — Teracom partners with businesses to build custom, high-performance, secure, and scalable software.',
        content: null, ctaLabel: 'Free Consultation', ctaUrl: '/contact', items: [],
      },
      ja: {
        tag: null,
        title: 'ソフトウェア開発',
        description: 'アイデアから製品まで — Teracomは企業と協力して、カスタム・高性能・セキュア・スケーラブルなソフトウェアを構築します。',
        content: null, ctaLabel: '無料相談', ctaUrl: '/contact', items: [],
      },
    },
  },

  // ── 2. overview ──────────────────────────────────────────────────────────────
  {
    blockKey: 'overview',
    order: 1,
    isActive: true,
    image: '',
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'TỔNG QUAN',
        title: 'Phần Mềm Đúng Nghiệp Vụ, Đúng Thời Điểm',
        description: null,
        content: '<p>Teracom cung cấp dịch vụ phát triển phần mềm toàn diện — từ phân tích yêu cầu, thiết kế kiến trúc, lập trình, kiểm thử đến triển khai và bảo trì.</p><p>Với đội ngũ hơn 150 kỹ sư phần mềm có kinh nghiệm, chúng tôi đã xây dựng thành công các hệ thống quản lý doanh nghiệp, ứng dụng mobile, nền tảng thương mại điện tử và giải pháp AI cho khách hàng tại Việt Nam và Nhật Bản.</p>',
        ctaLabel: null, ctaUrl: null, items: [],
      },
      en: {
        tag: 'OVERVIEW',
        title: 'Software That Fits Your Business, Right on Time',
        description: null,
        content: '<p>Teracom provides comprehensive software development services — from requirements analysis, architecture design, coding, testing to deployment and maintenance.</p><p>With a team of over 150 experienced software engineers, we have successfully built enterprise management systems, mobile applications, e-commerce platforms, and AI solutions for clients in Vietnam and Japan.</p>',
        ctaLabel: null, ctaUrl: null, items: [],
      },
      ja: {
        tag: '概要',
        title: 'ビジネスに合ったソフトウェアを、適切なタイミングで',
        description: null,
        content: '<p>Teracomは要件分析、アーキテクチャ設計、コーディング、テスト、デプロイ、保守まで包括的なソフトウェア開発サービスを提供しています。</p><p>150名以上の経験豊富なソフトウェアエンジニアチームで、ベトナムと日本のクライアント向けに基幹業務システム、モバイルアプリ、ECプラットフォーム、AIソリューションを成功裏に構築してきました。</p>',
        ctaLabel: null, ctaUrl: null, items: [],
      },
    },
  },

  // ── 3. features ──────────────────────────────────────────────────────────────
  {
    blockKey: 'features',
    order: 2,
    isActive: true,
    image: null,
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'TÍNH NĂNG',
        title: 'Chúng Tôi Phát Triển Những Gì?',
        description: 'Đội ngũ Teracom có năng lực xây dựng đa dạng loại phần mềm từ web đến mobile, từ B2B đến B2C.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-globe', title: 'Web Application', description: 'Dashboard, CRM, ERP, cổng thông tin doanh nghiệp — xây dựng trên React, Vue, NestJS, Laravel.' },
          { id: randomUUID(), type: 'card', icon: 'icon-smartphone', title: 'Mobile Application', description: 'iOS và Android native hoặc cross-platform (React Native, Flutter) với UX mượt mà.' },
          { id: randomUUID(), type: 'card', icon: 'icon-cpu', title: 'AI & Tích hợp', description: 'Tích hợp mô hình AI, OCR, nhận diện hình ảnh vào hệ thống phần mềm hiện có.' },
          { id: randomUUID(), type: 'card', icon: 'icon-server', title: 'Backend & API', description: 'Microservices, REST API, GraphQL — thiết kế cho hiệu suất cao và khả năng mở rộng.' },
        ],
      },
      en: {
        tag: 'FEATURES',
        title: 'What Do We Develop?',
        description: 'Teracom\'s team has the capability to build diverse types of software from web to mobile, B2B to B2C.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-globe', title: 'Web Application', description: 'Dashboards, CRM, ERP, enterprise portals — built on React, Vue, NestJS, Laravel.' },
          { id: randomUUID(), type: 'card', icon: 'icon-smartphone', title: 'Mobile Application', description: 'iOS and Android native or cross-platform (React Native, Flutter) with smooth UX.' },
          { id: randomUUID(), type: 'card', icon: 'icon-cpu', title: 'AI & Integration', description: 'Integrate AI models, OCR, image recognition into existing software systems.' },
          { id: randomUUID(), type: 'card', icon: 'icon-server', title: 'Backend & API', description: 'Microservices, REST API, GraphQL — designed for high performance and scalability.' },
        ],
      },
      ja: {
        tag: '機能',
        title: '私たちが開発するもの',
        description: 'TeracomチームはWebからモバイル、B2BからB2Cまで多様な種類のソフトウェアを構築する能力を持っています。',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'card', icon: 'icon-globe', title: 'Webアプリケーション', description: 'ダッシュボード、CRM、ERP、企業ポータル — React、Vue、NestJS、Laravelで構築。' },
          { id: randomUUID(), type: 'card', icon: 'icon-smartphone', title: 'モバイルアプリケーション', description: 'iOSとAndroidのネイティブまたはクロスプラットフォーム（React Native、Flutter）でスムーズなUX。' },
          { id: randomUUID(), type: 'card', icon: 'icon-cpu', title: 'AI・統合', description: 'AIモデル、OCR、画像認識を既存ソフトウェアシステムに統合。' },
          { id: randomUUID(), type: 'card', icon: 'icon-server', title: 'バックエンド・API', description: 'マイクロサービス、REST API、GraphQL — 高パフォーマンスとスケーラビリティのための設計。' },
        ],
      },
    },
  },

  // ── 4. process ───────────────────────────────────────────────────────────────
  {
    blockKey: 'process',
    order: 3,
    isActive: true,
    image: null,
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'QUY TRÌNH',
        title: 'Quy Trình Phát Triển Phần Mềm',
        description: 'Quy trình Agile minh bạch, cập nhật tiến độ liên tục để khách hàng luôn nắm rõ.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: 'Phân tích yêu cầu', description: 'Thu thập và phân tích yêu cầu nghiệp vụ, xác định phạm vi và mục tiêu dự án.' },
          { id: randomUUID(), type: 'numbered', title: 'Thiết kế & Kiến trúc', description: 'Thiết kế UI/UX wireframe, lên kiến trúc hệ thống, chọn công nghệ phù hợp.' },
          { id: randomUUID(), type: 'numbered', title: 'Phát triển theo Sprint', description: 'Code theo sprint 2 tuần, demo định kỳ, điều chỉnh linh hoạt theo phản hồi.' },
          { id: randomUUID(), type: 'numbered', title: 'Kiểm thử & QA', description: 'Unit test, integration test, UAT — đảm bảo chất lượng trước khi go-live.' },
          { id: randomUUID(), type: 'numbered', title: 'Triển khai & Bảo trì', description: 'Deploy lên cloud, hỗ trợ sau launch, bảo trì và nâng cấp định kỳ.' },
        ],
      },
      en: {
        tag: 'PROCESS',
        title: 'Software Development Process',
        description: 'Transparent Agile process with continuous progress updates so clients are always informed.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: 'Requirements Analysis', description: 'Gather and analyze business requirements, define project scope and objectives.' },
          { id: randomUUID(), type: 'numbered', title: 'Design & Architecture', description: 'UI/UX wireframe design, system architecture, technology selection.' },
          { id: randomUUID(), type: 'numbered', title: 'Sprint-based Development', description: '2-week sprints, regular demos, flexible adjustments based on feedback.' },
          { id: randomUUID(), type: 'numbered', title: 'Testing & QA', description: 'Unit tests, integration tests, UAT — ensuring quality before go-live.' },
          { id: randomUUID(), type: 'numbered', title: 'Deployment & Maintenance', description: 'Cloud deployment, post-launch support, periodic maintenance and upgrades.' },
        ],
      },
      ja: {
        tag: 'プロセス',
        title: 'ソフトウェア開発プロセス',
        description: '透明なアジャイルプロセスで継続的な進捗報告を行い、クライアントが常に状況を把握できます。',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'numbered', title: '要件分析', description: 'ビジネス要件の収集・分析、プロジェクトスコープと目標の定義。' },
          { id: randomUUID(), type: 'numbered', title: '設計・アーキテクチャ', description: 'UI/UXワイヤーフレーム設計、システムアーキテクチャ、技術選定。' },
          { id: randomUUID(), type: 'numbered', title: 'スプリント開発', description: '2週間スプリント、定期デモ、フィードバックに基づく柔軟な調整。' },
          { id: randomUUID(), type: 'numbered', title: 'テスト・QA', description: 'ユニットテスト、統合テスト、UAT — ゴーライブ前の品質保証。' },
          { id: randomUUID(), type: 'numbered', title: 'デプロイ・保守', description: 'クラウドデプロイ、ローンチ後サポート、定期的な保守とアップグレード。' },
        ],
      },
    },
  },

  // ── 5. why-us ────────────────────────────────────────────────────────────────
  {
    blockKey: 'why-us',
    order: 4,
    isActive: true,
    image: null,
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'TẠI SAO CHỌN CHÚNG TÔI',
        title: 'Tại Sao Chọn Teracom?',
        description: null, content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Đội ngũ 150+ kỹ sư có kinh nghiệm dự án thực tế tại VN & Nhật' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Cam kết deadline — on-time delivery với quy trình quản lý dự án chặt chẽ' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Source code sạch, có tài liệu đầy đủ, bàn giao toàn bộ' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Hỗ trợ sau bàn giao 12 tháng, SLA rõ ràng' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Kinh nghiệm domain: manufacturing, retail, logistics, fintech, edtech' },
        ],
      },
      en: {
        tag: 'WHY CHOOSE US',
        title: 'Why Choose Teracom?',
        description: null, content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Team of 150+ engineers with real project experience in VN & Japan' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Deadline commitment — on-time delivery with rigorous project management' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Clean source code, fully documented, fully handed over' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '12-month post-delivery support with clear SLA' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'Domain expertise: manufacturing, retail, logistics, fintech, edtech' },
        ],
      },
      ja: {
        tag: 'なぜ選ばれるか',
        title: 'なぜTeracomを選ぶのか？',
        description: null, content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'ベトナム・日本での実プロジェクト経験を持つ150名以上のエンジニアチーム' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '厳格なプロジェクト管理によるデッドライン遵守・オンタイムデリバリー' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'クリーンなソースコード、完全なドキュメント、全量納品' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: '明確なSLAによる12ヶ月のデリバリー後サポート' },
          { id: randomUUID(), type: 'bullet', icon: 'icon-check', title: 'ドメイン専門性：製造、小売、物流、フィンテック、EdTech' },
        ],
      },
    },
  },

  // ── 6. technologies ──────────────────────────────────────────────────────────
  {
    blockKey: 'technologies',
    order: 5,
    isActive: true,
    image: null,
    images: null,
    video: null,
    translations: {
      vi: {
        tag: 'CÔNG NGHỆ',
        title: 'Công Nghệ Chúng Tôi Sử Dụng',
        description: 'Stack công nghệ hiện đại, được lựa chọn phù hợp theo từng bài toán cụ thể.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'stat', icon: 'icon-react', title: 'React / Next.js', description: 'Frontend' },
          { id: randomUUID(), type: 'stat', icon: 'icon-nestjs', title: 'NestJS / Laravel', description: 'Backend' },
          { id: randomUUID(), type: 'stat', icon: 'icon-flutter', title: 'React Native / Flutter', description: 'Mobile' },
          { id: randomUUID(), type: 'stat', icon: 'icon-postgres', title: 'PostgreSQL / MySQL', description: 'Database' },
          { id: randomUUID(), type: 'stat', icon: 'icon-docker', title: 'Docker / Kubernetes', description: 'DevOps' },
          { id: randomUUID(), type: 'stat', icon: 'icon-aws', title: 'AWS / GCP', description: 'Cloud' },
        ],
      },
      en: {
        tag: 'TECHNOLOGIES',
        title: 'Technologies We Use',
        description: 'Modern tech stack, chosen to fit each specific problem.',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'stat', icon: 'icon-react', title: 'React / Next.js', description: 'Frontend' },
          { id: randomUUID(), type: 'stat', icon: 'icon-nestjs', title: 'NestJS / Laravel', description: 'Backend' },
          { id: randomUUID(), type: 'stat', icon: 'icon-flutter', title: 'React Native / Flutter', description: 'Mobile' },
          { id: randomUUID(), type: 'stat', icon: 'icon-postgres', title: 'PostgreSQL / MySQL', description: 'Database' },
          { id: randomUUID(), type: 'stat', icon: 'icon-docker', title: 'Docker / Kubernetes', description: 'DevOps' },
          { id: randomUUID(), type: 'stat', icon: 'icon-aws', title: 'AWS / GCP', description: 'Cloud' },
        ],
      },
      ja: {
        tag: 'テクノロジー',
        title: '使用するテクノロジー',
        description: '各課題に合わせて選択された最新のテックスタック。',
        content: null, ctaLabel: null, ctaUrl: null,
        items: [
          { id: randomUUID(), type: 'stat', icon: 'icon-react', title: 'React / Next.js', description: 'フロントエンド' },
          { id: randomUUID(), type: 'stat', icon: 'icon-nestjs', title: 'NestJS / Laravel', description: 'バックエンド' },
          { id: randomUUID(), type: 'stat', icon: 'icon-flutter', title: 'React Native / Flutter', description: 'モバイル' },
          { id: randomUUID(), type: 'stat', icon: 'icon-postgres', title: 'PostgreSQL / MySQL', description: 'データベース' },
          { id: randomUUID(), type: 'stat', icon: 'icon-docker', title: 'Docker / Kubernetes', description: 'DevOps' },
          { id: randomUUID(), type: 'stat', icon: 'icon-aws', title: 'AWS / GCP', description: 'クラウド' },
        ],
      },
    },
  },
];

// ─── Seed logic ───────────────────────────────────────────────────────────────

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Database connected. Seeding Service: Phát triển phần mềm...\n');

  const serviceRepo = AppDataSource.getRepository('services');
  const serviceTransRepo = AppDataSource.getRepository('service_translations');
  const blockRepo = AppDataSource.getRepository('service_blocks');
  const blockTransRepo = AppDataSource.getRepository('service_block_translations');

  // Upsert service
  let service = await serviceRepo.findOne({ where: { siteId: SITE_ID, slug: SERVICE.slug } });
  if (!service) {
    service = serviceRepo.create({
      siteId: SITE_ID,
      slug: SERVICE.slug,
      thumbnail: SERVICE.thumbnail,
      icon: SERVICE.icon,
      status: SERVICE.status,
      order: SERVICE.order,
    });
    service = await serviceRepo.save(service);
    console.log(`  ✚ Created service: ${SERVICE.slug} (id=${service.id})`);
  } else {
    console.log(`  ~ Service exists: ${SERVICE.slug} (id=${service.id}) — skipping`);
  }

  // Upsert service translations
  for (const lang of LANGS) {
    const t = SERVICE.translations[lang];
    const existing = await serviceTransRepo.findOne({ where: { serviceId: service.id, lang } });
    if (existing) {
      Object.assign(existing, t);
      await serviceTransRepo.save(existing);
      console.log(`    · Updated service translation [${lang}]`);
    } else {
      await serviceTransRepo.save(serviceTransRepo.create({ ...t, serviceId: service.id, lang }));
      console.log(`    · Created service translation [${lang}]`);
    }
  }

  // Upsert blocks
  for (const def of BLOCKS) {
    let block = await blockRepo.findOne({ where: { serviceId: service.id, blockKey: def.blockKey } });
    if (!block) {
      block = blockRepo.create({
        serviceId: service.id,
        blockKey: def.blockKey,
        order: def.order,
        isActive: def.isActive,
        image: def.image,
        images: def.images,
        video: def.video,
      });
      block = await blockRepo.save(block);
      console.log(`\n  ✚ Created block: ${def.blockKey} (id=${block.id})`);
    } else {
      console.log(`\n  ~ Block exists: ${def.blockKey} (id=${block.id}) — updating translations only`);
    }

    for (const lang of LANGS) {
      const t = def.translations[lang];
      const existing = await blockTransRepo.findOne({ where: { blockId: block.id, lang } });
      if (existing) {
        Object.assign(existing, {
          tag: t.tag,
          title: t.title,
          description: t.description,
          content: t.content,
          ctaLabel: t.ctaLabel,
          ctaUrl: t.ctaUrl,
          items: t.items,
        });
        await blockTransRepo.save(existing);
        console.log(`    · Updated block translation [${lang}]`);
      } else {
        await blockTransRepo.save(
          blockTransRepo.create({
            blockId: block.id,
            lang,
            tag: t.tag,
            title: t.title,
            description: t.description,
            content: t.content,
            ctaLabel: t.ctaLabel,
            ctaUrl: t.ctaUrl,
            items: t.items,
          }),
        );
        console.log(`    · Created block translation [${lang}]`);
      }
    }
  }

  console.log('\n✅ Service seed completed successfully!');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
