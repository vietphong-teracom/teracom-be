import { randomUUID } from 'crypto';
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

const featureItems = [
  {
    id: randomUUID(),
    type: 'card',
    title: 'Nền tảng tích hợp và quản lý dữ liệu',
    description:
      'Giải pháp cho phép tích hợp và đồng bộ dữ liệu từ nhiều hệ thống khác nhau như: cơ sở dữ liệu nghiệp vụ, hệ thống thông tin chuyên ngành, dữ liệu GIS, email và các nền tảng quản lý khác. Tất cả dữ liệu được tập trung trên một nền tảng thống nhất, giúp loại bỏ tình trạng phân tán thông tin và tạo nền tảng cho việc khai thác dữ liệu hiệu quả.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Trung tâm điều hành thông minh (IOC)',
    description:
      'Hệ thống IOC đóng vai trò là trung tâm điều hành và giám sát tổng thể, cung cấp các dashboard trực quan giúp lãnh đạo theo dõi hoạt động của các đơn vị, hệ thống và dịch vụ theo thời gian thực. Nhờ đó, các quyết định quản lý có thể được đưa ra nhanh chóng và chính xác dựa trên dữ liệu cập nhật liên tục.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Giám sát sự kiện và cảnh báo thông minh',
    description:
      'Hệ thống hỗ trợ giám sát sự kiện và cảnh báo thông minh, cho phép phát hiện sớm các vấn đề phát sinh trong quá trình vận hành. Khi xảy ra sự cố hoặc sự kiện bất thường, hệ thống sẽ tự động gửi cảnh báo đến các bộ phận liên quan để kịp thời xử lý.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Quản lý quy trình và nghiệp vụ',
    description:
      'Giải pháp giúp số hóa và quản lý các quy trình nghiệp vụ, từ đó chuẩn hóa quy trình làm việc, theo dõi tiến độ xử lý công việc và nâng cao tính minh bạch trong quản lý. Việc tự động hóa các quy trình giúp giảm tải công việc thủ công và nâng cao hiệu suất làm việc của cán bộ.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Phân tích dữ liệu nâng cao và Trí tuệ nhân tạo',
    description:
      'Hệ thống tích hợp các công nghệ Big Data, AI và Machine Learning để phân tích dữ liệu từ nhiều nguồn khác nhau. Nhờ đó, các cơ quan quản lý có thể khai thác dữ liệu hiệu quả hơn, phát hiện xu hướng, hỗ trợ dự báo và đưa ra quyết định chiến lược dựa trên dữ liệu.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Báo cáo và quản lý KPI',
    description:
      'Giải pháp cung cấp các công cụ báo cáo và quản lý KPI trực quan, giúp theo dõi hiệu quả hoạt động của các đơn vị, đánh giá tiến độ thực hiện mục tiêu và hỗ trợ lãnh đạo trong việc quản lý hiệu suất tổ chức.',
  },
  {
    id: randomUUID(),
    type: 'card',
    title: 'Bảo mật và an toàn hệ thống',
    description:
      'Hệ thống được thiết kế với nhiều lớp bảo mật, bao gồm bảo mật hạ tầng, bảo mật mạng, bảo mật ứng dụng và bảo vệ dữ liệu. Kiến trúc bảo mật toàn diện giúp đảm bảo hệ thống vận hành ổn định, an toàn và đáp ứng các yêu cầu về bảo vệ thông tin của cơ quan nhà nước.',
  },
];

const blocks = [
  {
    key: 'hero',
    order: 1,
    translation: {
      tag: 'Giải pháp',
      title: 'Tổng thể IOC',
      description:
        'Giải pháp IOC giúp kết nối dữ liệu, giám sát thời gian thực và hỗ trợ ra quyết định thông minh, nâng cao hiệu quả quản lý và vận hành cho cơ quan nhà nước.',
      content: null,
      ctaLabel: 'Liên hệ với chúng tôi',
      ctaUrl: '/contact',
      items: [],
    },
  },
  {
    key: 'intro',
    order: 2,
    translation: {
      tag: 'Giới thiệu',
      title: 'Giới thiệu',
      description: null,
      content:
        '<p>Giải pháp Chuyển đổi số cho Khối Chính phủ nhằm hỗ trợ các cơ quan nhà nước hiện đại hóa hệ thống quản lý, nâng cao hiệu quả điều hành và tăng cường khả năng phục vụ người dân và doanh nghiệp.</p><p>Giải pháp được xây dựng dựa trên mô hình Trung tâm điều hành thông minh (IOC), giúp kết nối các hệ thống dữ liệu, giám sát hoạt động theo thời gian thực và hỗ trợ lãnh đạo ra quyết định dựa trên dữ liệu. Thông qua nền tảng tích hợp linh hoạt và khả năng phân tích dữ liệu mạnh mẽ, hệ thống giúp hình thành một môi trường điều hành số đồng bộ, minh bạch và hiệu quả.</p>',
      ctaLabel: null,
      ctaUrl: null,
      items: [],
    },
  },
  {
    key: 'feature-cards',
    order: 3,
    translation: {
      tag: 'Giới thiệu',
      title: 'Các tính năng chính',
      description: null,
      content: null,
      ctaLabel: null,
      ctaUrl: null,
      items: featureItems,
    },
  },
  {
    key: 'contact-cta',
    order: 4,
    translation: {
      tag: 'Contact',
      title: 'Together, We Move Into the Future',
      description: null,
      content: null,
      ctaLabel: 'Send',
      ctaUrl: '/contact',
      items: [],
    },
  },
];

async function seed(): Promise<void> {
  await dataSource.initialize();
  await dataSource.transaction(async (manager) => {
    const group = await manager.query(
      `SELECT id FROM solution_groups WHERE site_id = $1 AND slug = $2 AND deleted_at IS NULL LIMIT 1`,
      [1, 'comprehensive-ioc'],
    );
    if (!group.length) throw new Error('Không tìm thấy group comprehensive-ioc của site 1');

    const existing = await manager.query(
      `SELECT id FROM solutions WHERE site_id = $1 AND slug = $2 AND deleted_at IS NULL LIMIT 1`,
      [1, 'tong-the-ioc'],
    );
    let solutionId: number;
    if (existing.length) {
      solutionId = existing[0].id;
      await manager.query(
        `UPDATE solutions SET group_id = $1, status = 'published', "order" = 0, updated_at = now() WHERE id = $2`,
        [group[0].id, solutionId],
      );
    } else {
      const inserted = await manager.query(
        `INSERT INTO solutions (site_id, group_id, slug, status, "order") VALUES ($1, $2, $3, 'published', 0) RETURNING id`,
        [1, group[0].id, 'tong-the-ioc'],
      );
      solutionId = inserted[0].id;
    }

    await manager.query(
      `INSERT INTO solution_translations (solution_id, lang, name, short_description, meta_title, meta_description)
       VALUES ($1, 'vi', $2, $3, $4, $5)
       ON CONFLICT (solution_id, lang) DO UPDATE SET
         name = EXCLUDED.name,
         short_description = EXCLUDED.short_description,
         meta_title = EXCLUDED.meta_title,
         meta_description = EXCLUDED.meta_description`,
      [
        solutionId,
        'Tổng thể IOC',
        'Giải pháp IOC kết nối dữ liệu, giám sát thời gian thực và hỗ trợ ra quyết định thông minh.',
        'Giải pháp Tổng thể IOC | Teracom',
        'Giải pháp IOC giúp hiện đại hóa quản lý, giám sát và điều hành cho cơ quan nhà nước.',
      ],
    );

    for (const block of blocks) {
      const existingBlock = await manager.query(
        `SELECT id FROM solution_blocks WHERE solution_id = $1 AND block_key = $2 LIMIT 1`,
        [solutionId, block.key],
      );
      let blockId: number;
      if (existingBlock.length) {
        blockId = existingBlock[0].id;
        await manager.query(
          `UPDATE solution_blocks SET "order" = $1, is_active = true WHERE id = $2`,
          [block.order, blockId],
        );
      } else {
        const insertedBlock = await manager.query(
          `INSERT INTO solution_blocks (solution_id, block_key, "order", is_active) VALUES ($1, $2, $3, true) RETURNING id`,
          [solutionId, block.key, block.order],
        );
        blockId = insertedBlock[0].id;
      }
      const translation = block.translation;
      await manager.query(
        `INSERT INTO solution_block_translations
          (block_id, lang, tag, title, description, content, cta_label, cta_url, items)
         VALUES ($1, 'vi', $2, $3, $4, $5, $6, $7, $8::jsonb)
         ON CONFLICT (block_id, lang) DO UPDATE SET
          tag = EXCLUDED.tag, title = EXCLUDED.title, description = EXCLUDED.description,
          content = EXCLUDED.content, cta_label = EXCLUDED.cta_label,
          cta_url = EXCLUDED.cta_url, items = EXCLUDED.items`,
        [
          blockId,
          translation.tag,
          translation.title,
          translation.description,
          translation.content,
          translation.ctaLabel,
          translation.ctaUrl,
          JSON.stringify(translation.items),
        ],
      );
    }

    console.log(`Solution Tổng thể IOC đã sẵn sàng với id=${solutionId}`);
  });
  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error(error);
  if (dataSource.isInitialized) await dataSource.destroy();
  process.exit(1);
});
