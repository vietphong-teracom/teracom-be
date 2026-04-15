/**
 * Seed script: 8 bài viết giới thiệu công ty Teracom
 * Chạy: npm run db:seed:news
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

const AppDataSource = new DataSource({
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

async function seed() {
  await AppDataSource.initialize();
  console.log('✅ Database connected');

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // ─── 1. Category ──────────────────────────────────────────────────────────
    console.log('→ Inserting categories...');

    const [cat] = await queryRunner.query(`
      INSERT INTO news_categories ("order", created_at, updated_at)
      VALUES (1, NOW(), NOW())
      RETURNING id
    `);
    const categoryId: number = cat.id;

    await queryRunner.query(`
      INSERT INTO news_category_translations (category_id, lang, slug, name, meta_title, meta_description)
      VALUES
        ($1, 'vi', 'gioi-thieu-cong-ty', 'Giới thiệu công ty',
         'Giới thiệu công ty Teracom', 'Những bài viết giới thiệu về công ty Teracom'),
        ($1, 'en', 'about-company', 'About Company',
         'About Teracom Company', 'Articles introducing Teracom company'),
        ($1, 'ja', 'kaisha-shoukai', '会社紹介',
         'テラコム会社紹介', 'テラコム会社を紹介する記事')
    `, [categoryId]);

    // ─── 2. Tags ──────────────────────────────────────────────────────────────
    console.log('→ Inserting tags...');

    const tagRows = await queryRunner.query(`
      INSERT INTO news_tags (slug, name_vi, name_en, name_ja, created_at, updated_at)
      VALUES
        ('teracom',         'Teracom',           'Teracom',          'テラコム',         NOW(), NOW()),
        ('cong-nghe',       'Công nghệ',          'Technology',       'テクノロジー',     NOW(), NOW()),
        ('giai-phap',       'Giải pháp',          'Solutions',        'ソリューション',   NOW(), NOW()),
        ('vien-thong',      'Viễn thông',          'Telecommunications', '通信',          NOW(), NOW()),
        ('doi-ngu',         'Đội ngũ nhân sự',    'Our Team',         'チーム',           NOW(), NOW()),
        ('thanh-tuu',       'Thành tựu',          'Achievements',     '実績',             NOW(), NOW())
      RETURNING id
    `);
    const [tagTeracom, tagTech, tagSolutions, tagTelecom, tagTeam, tagAchievement] =
      tagRows.map((r: { id: number }) => r.id);

    // ─── 3. Helper to insert a News + translations + blocks + relations ────────
    async function insertNews(data: {
      thumbnail: string;
      publishedAt: string;
      isFeatured: boolean;
      viewCount: number;
      vi: { slug: string; title: string; excerpt: string; metaTitle: string; metaDescription: string; content: string };
      en: { slug: string; title: string; excerpt: string; content: string };
      categoryIds: number[];
      tagIds: number[];
    }) {
      const [newsRow] = await queryRunner.query(`
        INSERT INTO news (thumbnail, status, published_at, view_count, is_featured, created_at, updated_at)
        VALUES ($1, 'published', $2, $3, $4, NOW(), NOW())
        RETURNING id
      `, [data.thumbnail, data.publishedAt, data.viewCount, data.isFeatured]);
      const newsId: number = newsRow.id;

      // Vietnamese translation
      await queryRunner.query(`
        INSERT INTO news_translations
          (news_id, lang, slug, title, excerpt, meta_title, meta_description)
        VALUES ($1, 'vi', $2, $3, $4, $5, $6)
      `, [newsId, data.vi.slug, data.vi.title, data.vi.excerpt, data.vi.metaTitle, data.vi.metaDescription]);

      // English translation (meta_title max 70 chars, meta_description max 160 chars)
      await queryRunner.query(`
        INSERT INTO news_translations
          (news_id, lang, slug, title, excerpt, meta_title, meta_description)
        VALUES ($1, 'en', $2, $3, $4, $5, $6)
      `, [
        newsId,
        data.en.slug,
        data.en.title,
        data.en.excerpt,
        data.en.title.substring(0, 70),
        data.en.excerpt.substring(0, 160),
      ]);

      // Vietnamese block
      await queryRunner.query(`
        INSERT INTO news_blocks (news_id, lang, type, "order", content)
        VALUES ($1, 'vi', 'richtext', 1, $2)
      `, [newsId, data.vi.content]);

      // English block
      await queryRunner.query(`
        INSERT INTO news_blocks (news_id, lang, type, "order", content)
        VALUES ($1, 'en', 'richtext', 1, $2)
      `, [newsId, data.en.content]);

      // Category mapping
      for (const catId of data.categoryIds) {
        await queryRunner.query(`
          INSERT INTO news_category_map (news_id, category_id) VALUES ($1, $2)
        `, [newsId, catId]);
      }

      // Tag mapping
      for (const tagId of data.tagIds) {
        await queryRunner.query(`
          INSERT INTO news_tag_map (news_id, tag_id) VALUES ($1, $2)
        `, [newsId, tagId]);
      }

      return newsId;
    }

    // ─── 4. Articles ──────────────────────────────────────────────────────────
    console.log('→ Inserting news articles...');

    await insertNews({
      thumbnail: '/uploads/news/teracom-overview.jpg',
      publishedAt: '2025-01-10',
      isFeatured: true,
      viewCount: 1245,
      vi: {
        slug: 'tong-quan-ve-cong-ty-teracom',
        title: 'Tổng quan về Công ty Teracom – Tiên phong công nghệ viễn thông Việt Nam',
        excerpt: 'Teracom là công ty công nghệ viễn thông hàng đầu Việt Nam với hơn 15 năm kinh nghiệm, cung cấp các giải pháp số toàn diện cho doanh nghiệp và tổ chức.',
        metaTitle: 'Tổng quan Công ty Teracom | Công nghệ viễn thông',
        metaDescription: 'Tìm hiểu về Teracom – công ty tiên phong trong lĩnh vực công nghệ viễn thông tại Việt Nam với hơn 15 năm kinh nghiệm phát triển các giải pháp số.',
        content: `<h2>Về Công ty Teracom</h2>
<p>Công ty Cổ phần Công nghệ Teracom được thành lập vào năm 2008, trụ sở chính tại Hà Nội. Trải qua hơn 15 năm hình thành và phát triển, Teracom đã khẳng định vị thế là một trong những doanh nghiệp công nghệ viễn thông hàng đầu tại Việt Nam.</p>
<h2>Tầm nhìn và Sứ mệnh</h2>
<p>Tầm nhìn của Teracom là trở thành đối tác công nghệ tin cậy hàng đầu khu vực Đông Nam Á, cung cấp các giải pháp chuyển đổi số toàn diện giúp doanh nghiệp tối ưu hóa hoạt động và tăng trưởng bền vững.</p>
<p>Sứ mệnh của chúng tôi là ứng dụng công nghệ tiên tiến nhất để giải quyết các bài toán thực tiễn của doanh nghiệp Việt Nam, góp phần thúc đẩy quá trình chuyển đổi số quốc gia.</p>
<h2>Giá trị cốt lõi</h2>
<ul>
  <li><strong>Đổi mới sáng tạo:</strong> Không ngừng nghiên cứu và ứng dụng công nghệ mới</li>
  <li><strong>Chất lượng vượt trội:</strong> Cam kết cung cấp sản phẩm và dịch vụ đạt chuẩn quốc tế</li>
  <li><strong>Khách hàng là trọng tâm:</strong> Lắng nghe và đáp ứng mọi nhu cầu của đối tác</li>
  <li><strong>Đội ngũ tài năng:</strong> Xây dựng môi trường làm việc chuyên nghiệp, sáng tạo</li>
</ul>`,
      },
      en: {
        slug: 'overview-of-teracom-company',
        title: 'Overview of Teracom Company – Pioneering Telecom Technology in Vietnam',
        excerpt: 'Teracom is one of Vietnam\'s leading telecom technology companies with over 15 years of experience providing comprehensive digital solutions.',
        content: `<h2>About Teracom</h2>
<p>Teracom Technology Joint Stock Company was founded in 2008, headquartered in Hanoi. Over more than 15 years of development, Teracom has established itself as one of the leading telecom technology enterprises in Vietnam.</p>
<h2>Vision and Mission</h2>
<p>Our vision is to become the most trusted technology partner in Southeast Asia, providing comprehensive digital transformation solutions to help businesses optimize operations and achieve sustainable growth.</p>
<h2>Core Values</h2>
<ul>
  <li><strong>Innovation:</strong> Continuously researching and applying new technologies</li>
  <li><strong>Excellence:</strong> Committed to delivering internationally standardized products and services</li>
  <li><strong>Customer Focus:</strong> Listening and responding to every partner's needs</li>
  <li><strong>Talented Team:</strong> Building a professional, creative work environment</li>
</ul>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeracom, tagTelecom],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-history.jpg',
      publishedAt: '2025-01-20',
      isFeatured: true,
      viewCount: 892,
      vi: {
        slug: 'lich-su-hinh-thanh-va-phat-trien-teracom',
        title: 'Lịch sử hình thành và phát triển Teracom – Hành trình 15 năm đổi mới',
        excerpt: 'Nhìn lại hành trình 15 năm xây dựng và phát triển của Teracom từ một startup nhỏ đến doanh nghiệp công nghệ hàng đầu với hơn 500 nhân sự.',
        metaTitle: 'Lịch sử phát triển Teracom | 15 năm đổi mới',
        metaDescription: 'Khám phá hành trình 15 năm xây dựng và phát triển của Teracom từ startup nhỏ trở thành doanh nghiệp công nghệ hàng đầu Việt Nam.',
        content: `<h2>Những mốc son lịch sử</h2>
<p>Năm 2008, Teracom được thành lập với vốn điều lệ ban đầu chỉ 2 tỷ đồng và đội ngũ 12 kỹ sư đầy nhiệt huyết. Mục tiêu ban đầu là cung cấp các giải pháp viễn thông cho doanh nghiệp vừa và nhỏ tại Hà Nội.</p>
<h2>Giai đoạn 2008 – 2012: Đặt nền móng</h2>
<p>Trong giai đoạn đầu, Teracom tập trung vào xây dựng hạ tầng kỹ thuật và phát triển đội ngũ. Năm 2010, công ty ký kết hợp đồng đầu tiên trị giá 5 tỷ đồng với một tập đoàn viễn thông lớn – cột mốc quan trọng khẳng định năng lực.</p>
<h2>Giai đoạn 2013 – 2018: Tăng tốc mở rộng</h2>
<p>Teracom mở rộng quy mô nhanh chóng, thành lập các chi nhánh tại TP. Hồ Chí Minh và Đà Nẵng. Đội ngũ nhân sự tăng lên 200 người. Công ty bắt đầu triển khai các dự án chuyển đổi số quy mô lớn cho khách hàng trong nước.</p>
<h2>Giai đoạn 2019 – Nay: Vươn tầm quốc tế</h2>
<p>Teracom chính thức gia nhập thị trường khu vực với các dự án tại Lào, Campuchia và Myanmar. Hiện tại công ty có hơn 500 nhân sự, phục vụ hơn 300 khách hàng doanh nghiệp, đạt doanh thu trên 150 tỷ đồng/năm.</p>`,
      },
      en: {
        slug: 'teracom-history-and-development',
        title: 'Teracom\'s History and Development – A 15-Year Journey of Innovation',
        excerpt: 'Looking back at Teracom\'s 15-year journey from a small startup to a leading technology enterprise with over 500 employees.',
        content: `<h2>Key Milestones</h2>
<p>In 2008, Teracom was founded with an initial charter capital and a team of 12 passionate engineers. The initial goal was to provide telecom solutions for small and medium enterprises in Hanoi.</p>
<h2>2008–2012: Laying the Foundation</h2>
<p>During the early period, Teracom focused on building technical infrastructure and developing its team. In 2010, the company signed its first major contract – an important milestone affirming its capabilities.</p>
<h2>2013–2018: Rapid Expansion</h2>
<p>Teracom expanded rapidly, establishing branches in Ho Chi Minh City and Da Nang. The workforce grew to 200 people. The company began implementing large-scale digital transformation projects for domestic clients.</p>
<h2>2019–Present: Going Regional</h2>
<p>Teracom officially entered the regional market with projects in Laos, Cambodia, and Myanmar. Currently the company has over 500 staff, serves more than 300 enterprise clients, achieving annual revenue exceeding 150 billion VND.</p>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeracom, tagAchievement],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-services.jpg',
      publishedAt: '2025-02-05',
      isFeatured: false,
      viewCount: 674,
      vi: {
        slug: 'cac-dich-vu-cong-nghe-chinh-cua-teracom',
        title: 'Các dịch vụ công nghệ chính của Teracom – Giải pháp toàn diện cho doanh nghiệp',
        excerpt: 'Teracom cung cấp đa dạng dịch vụ công nghệ từ hạ tầng viễn thông, phần mềm doanh nghiệp đến giải pháp điện toán đám mây và an ninh mạng.',
        metaTitle: 'Dịch vụ công nghệ Teracom | Giải pháp doanh nghiệp',
        metaDescription: 'Khám phá danh mục dịch vụ công nghệ toàn diện của Teracom: viễn thông, phần mềm, cloud computing và an ninh mạng.',
        content: `<h2>Danh mục dịch vụ của Teracom</h2>
<p>Teracom cung cấp bộ giải pháp công nghệ toàn diện, được thiết kế để đáp ứng mọi nhu cầu chuyển đổi số của doanh nghiệp hiện đại.</p>
<h2>1. Hạ tầng & Viễn thông</h2>
<p>Thiết kế, triển khai và vận hành hạ tầng mạng viễn thông quy mô lớn. Teracom là đối tác chính thức của các hãng công nghệ hàng đầu thế giới như Cisco, Huawei, Nokia trong triển khai hạ tầng 4G/5G.</p>
<h2>2. Phần mềm Doanh nghiệp (ERP/CRM)</h2>
<p>Phát triển và tích hợp các hệ thống quản lý doanh nghiệp, từ ERP, CRM đến các ứng dụng đặc thù theo ngành. Đội ngũ 150 kỹ sư phần mềm với kinh nghiệm đa ngành.</p>
<h2>3. Điện toán Đám mây</h2>
<p>Cung cấp dịch vụ Cloud (IaaS, PaaS, SaaS) trên nền tảng Teracom Cloud và các đối tác AWS, Azure, Google Cloud. Hỗ trợ doanh nghiệp di chuyển lên đám mây an toàn, hiệu quả.</p>
<h2>4. An ninh Mạng & Bảo mật</h2>
<p>Tư vấn, kiểm thử bảo mật và triển khai các giải pháp an ninh mạng toàn diện. Đội ngũ chuyên gia bảo mật được chứng nhận CISSP, CEH đảm bảo an toàn thông tin cho khách hàng 24/7.</p>`,
      },
      en: {
        slug: 'teracom-main-technology-services',
        title: 'Teracom\'s Main Technology Services – Comprehensive Solutions for Enterprises',
        excerpt: 'Teracom provides diverse technology services from telecom infrastructure and enterprise software to cloud computing and cybersecurity solutions.',
        content: `<h2>Teracom's Service Portfolio</h2>
<p>Teracom provides a comprehensive technology solution suite designed to meet all digital transformation needs of modern enterprises.</p>
<h2>1. Infrastructure & Telecommunications</h2>
<p>Design, deployment, and operation of large-scale telecom network infrastructure. Teracom is an official partner of world-leading technology brands including Cisco, Huawei, and Nokia.</p>
<h2>2. Enterprise Software (ERP/CRM)</h2>
<p>Development and integration of enterprise management systems, from ERP, CRM to industry-specific applications. A team of 150 software engineers with cross-industry experience.</p>
<h2>3. Cloud Computing</h2>
<p>Providing Cloud services (IaaS, PaaS, SaaS) on the Teracom Cloud platform and with partners AWS, Azure, and Google Cloud. Supporting businesses in safely and efficiently migrating to the cloud.</p>
<h2>4. Cybersecurity</h2>
<p>Consulting, security testing, and implementing comprehensive cybersecurity solutions. CISSP and CEH certified security experts ensuring information security for clients 24/7.</p>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTech, tagSolutions],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-leadership.jpg',
      publishedAt: '2025-02-18',
      isFeatured: false,
      viewCount: 531,
      vi: {
        slug: 'ban-lanh-dao-va-doi-ngu-nhan-su-teracom',
        title: 'Ban lãnh đạo và đội ngũ nhân sự Teracom – Những con người tạo nên sự khác biệt',
        excerpt: 'Teracom tự hào sở hữu đội ngũ lãnh đạo dày dạn kinh nghiệm và hơn 500 chuyên gia công nghệ được đào tạo bài bản trong và ngoài nước.',
        metaTitle: 'Ban lãnh đạo Teracom | Đội ngũ nhân sự chuyên nghiệp',
        metaDescription: 'Tìm hiểu về ban lãnh đạo và đội ngũ nhân sự tài năng của Teracom – những người tạo nên thành công của công ty.',
        content: `<h2>Ban Lãnh đạo Teracom</h2>
<p>Teracom được dẫn dắt bởi đội ngũ lãnh đạo có tầm nhìn xa trông rộng, với kinh nghiệm sâu rộng trong lĩnh vực công nghệ và quản trị doanh nghiệp.</p>
<h2>Hội đồng Quản trị</h2>
<p><strong>Ông Nguyễn Văn Minh – Chủ tịch HĐQT:</strong> Với hơn 20 năm kinh nghiệm trong ngành viễn thông, ông Minh từng giữ các vị trí lãnh đạo cấp cao tại nhiều tập đoàn công nghệ lớn trong và ngoài nước trước khi sáng lập Teracom.</p>
<p><strong>Bà Trần Thị Lan – Tổng Giám đốc:</strong> Tốt nghiệp Thạc sĩ Quản trị Kinh doanh tại Đại học NUS (Singapore), bà Lan có hơn 15 năm kinh nghiệm điều hành doanh nghiệp công nghệ.</p>
<h2>Đội ngũ Nhân sự</h2>
<p>Teracom hiện có hơn 500 cán bộ, nhân viên tại 3 văn phòng trên toàn quốc. Trong đó:</p>
<ul>
  <li>60% là kỹ sư công nghệ thông tin với bằng đại học trở lên</li>
  <li>35% có chứng chỉ quốc tế (CCNA, AWS, PMP...)</li>
  <li>20% có kinh nghiệm làm việc tại nước ngoài</li>
</ul>
<p>Teracom luôn đầu tư mạnh vào phát triển con người thông qua các chương trình đào tạo nội bộ và hợp tác với các trường đại học danh tiếng.</p>`,
      },
      en: {
        slug: 'teracom-leadership-and-human-resources',
        title: 'Teracom\'s Leadership and Human Resources – People Who Make the Difference',
        excerpt: 'Teracom is proud of its experienced leadership team and over 500 technology professionals trained both domestically and internationally.',
        content: `<h2>Teracom's Leadership</h2>
<p>Teracom is led by a visionary leadership team with extensive experience in technology and business management.</p>
<h2>Board of Directors</h2>
<p><strong>Mr. Nguyen Van Minh – Chairman:</strong> With over 20 years in the telecom industry, Mr. Minh held senior leadership positions at major technology corporations before founding Teracom.</p>
<p><strong>Ms. Tran Thi Lan – CEO:</strong> Holding an MBA from NUS (Singapore), Ms. Lan has over 15 years of experience managing technology enterprises.</p>
<h2>Our Team</h2>
<p>Teracom currently employs over 500 staff across 3 offices nationwide:</p>
<ul>
  <li>60% are IT engineers with bachelor's degrees or higher</li>
  <li>35% hold international certifications (CCNA, AWS, PMP...)</li>
  <li>20% have overseas work experience</li>
</ul>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeracom, tagTeam],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-achievements.jpg',
      publishedAt: '2025-03-01',
      isFeatured: true,
      viewCount: 1087,
      vi: {
        slug: 'thanh-tuu-va-giai-thuong-teracom-dat-duoc',
        title: 'Những thành tựu và giải thưởng nổi bật Teracom đã đạt được qua các năm',
        excerpt: 'Hàng loạt giải thưởng uy tín trong nước và quốc tế khẳng định vị thế và chất lượng dịch vụ của Teracom trên bản đồ công nghệ khu vực.',
        metaTitle: 'Thành tựu & Giải thưởng Teracom | Chứng nhận quốc tế',
        metaDescription: 'Danh sách các giải thưởng và thành tựu nổi bật của Teracom qua các năm, khẳng định chất lượng và uy tín trên thị trường công nghệ.',
        content: `<h2>Các Giải thưởng Nổi bật</h2>
<p>Sau hơn 15 năm hoạt động, Teracom đã được vinh danh với hàng chục giải thưởng uy tín, ghi nhận những đóng góp to lớn trong lĩnh vực công nghệ và chuyển đổi số.</p>
<h2>Giải thưởng Quốc gia</h2>
<ul>
  <li><strong>Top 10 Doanh nghiệp Công nghệ thông tin xuất sắc Việt Nam</strong> – Hiệp hội Phần mềm và Dịch vụ CNTT (VINASA), các năm 2019, 2021, 2023</li>
  <li><strong>Giải Sao Khuê</strong> – Giải thưởng danh giá nhất ngành phần mềm Việt Nam, năm 2020 và 2022</li>
  <li><strong>Thương hiệu Quốc gia Việt Nam</strong> – Bộ Công Thương trao tặng năm 2022</li>
  <li><strong>Top 50 Doanh nghiệp tăng trưởng nhanh nhất</strong> – Vietnam Report, năm 2021</li>
</ul>
<h2>Chứng nhận Quốc tế</h2>
<ul>
  <li>ISO/IEC 27001:2022 – Hệ thống quản lý an toàn thông tin</li>
  <li>ISO 9001:2015 – Hệ thống quản lý chất lượng</li>
  <li>CMMI Level 3 – Quy trình phát triển phần mềm</li>
  <li>Đối tác Vàng của Microsoft, Cisco, AWS tại Việt Nam</li>
</ul>
<h2>Thành tựu Kinh doanh</h2>
<p>Năm 2024, Teracom đạt doanh thu 185 tỷ đồng, tăng trưởng 23% so với năm trước. Công ty phục vụ hơn 300 khách hàng doanh nghiệp bao gồm các tập đoàn hàng đầu Việt Nam và nhiều tổ chức quốc tế.</p>`,
      },
      en: {
        slug: 'teracom-achievements-and-awards',
        title: 'Teracom\'s Notable Achievements and Awards Over the Years',
        excerpt: 'Numerous prestigious domestic and international awards affirm Teracom\'s standing and service quality on the regional technology map.',
        content: `<h2>Notable Awards</h2>
<p>After more than 15 years of operation, Teracom has been honored with dozens of prestigious awards, recognizing its major contributions to technology and digital transformation.</p>
<h2>National Awards</h2>
<ul>
  <li><strong>Top 10 Excellent IT Companies in Vietnam</strong> – VINASA, 2019, 2021, 2023</li>
  <li><strong>Sao Khue Award</strong> – Vietnam's most prestigious software award, 2020 and 2022</li>
  <li><strong>Vietnam National Brand</strong> – Ministry of Industry and Trade, 2022</li>
</ul>
<h2>International Certifications</h2>
<ul>
  <li>ISO/IEC 27001:2022 – Information Security Management</li>
  <li>ISO 9001:2015 – Quality Management System</li>
  <li>CMMI Level 3 – Software Development Process</li>
  <li>Gold Partner of Microsoft, Cisco, AWS in Vietnam</li>
</ul>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeracom, tagAchievement],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-culture.jpg',
      publishedAt: '2025-03-15',
      isFeatured: false,
      viewCount: 443,
      vi: {
        slug: 'van-hoa-doanh-nghiep-teracom',
        title: 'Văn hóa doanh nghiệp Teracom – Môi trường làm việc đẳng cấp, sáng tạo không giới hạn',
        excerpt: 'Văn hóa doanh nghiệp là nền tảng sức mạnh của Teracom, nơi mỗi nhân viên được trao quyền tự chủ, sáng tạo và phát triển bản thân không ngừng.',
        metaTitle: 'Văn hóa doanh nghiệp Teracom | Môi trường làm việc lý tưởng',
        metaDescription: 'Khám phá văn hóa doanh nghiệp độc đáo của Teracom – nơi đổi mới sáng tạo và phát triển con người là trên hết.',
        content: `<h2>Văn hóa "TERACOM WAY"</h2>
<p>Tại Teracom, chúng tôi xây dựng văn hóa doanh nghiệp dựa trên 5 giá trị cốt lõi mà chúng tôi gọi là "TERACOM WAY".</p>
<h2>T – Transparency (Minh bạch)</h2>
<p>Tất cả thông tin được chia sẻ công khai và minh bạch. Mọi quyết định đều có cơ sở rõ ràng và được giải thích cho toàn bộ nhân viên hiểu.</p>
<h2>E – Excellence (Xuất sắc)</h2>
<p>Chúng tôi không chấp nhận "đủ tốt" – mỗi sản phẩm, dịch vụ đều phải đạt mức xuất sắc. Điều này thể hiện trong từng dòng code, từng buổi họp khách hàng.</p>
<h2>R – Respect (Tôn trọng)</h2>
<p>Môi trường làm việc bình đẳng, nơi mọi ý kiến đều được lắng nghe. Teracom không phân biệt cấp bậc khi tiếp nhận ý tưởng sáng tạo.</p>
<h2>A – Agility (Linh hoạt)</h2>
<p>Trong bối cảnh công nghệ thay đổi nhanh chóng, Teracom luôn sẵn sàng thích nghi, học hỏi và đổi mới liên tục.</p>
<h2>Phúc lợi & Đãi ngộ</h2>
<p>Teracom cung cấp gói đãi ngộ cạnh tranh hàng đầu thị trường, bao gồm: lương tháng thứ 13-15, ESOP, bảo hiểm sức khỏe cao cấp, đào tạo quốc tế và lộ trình thăng tiến rõ ràng.</p>`,
      },
      en: {
        slug: 'teracom-corporate-culture',
        title: 'Teracom Corporate Culture – World-Class Work Environment, Unlimited Creativity',
        excerpt: 'Corporate culture is the foundation of Teracom\'s strength, where every employee is empowered to be autonomous, creative, and continuously self-developing.',
        content: `<h2>The "TERACOM WAY" Culture</h2>
<p>At Teracom, we build our corporate culture on 5 core values we call the "TERACOM WAY".</p>
<h2>T – Transparency</h2>
<p>All information is shared openly and transparently. Every decision has a clear basis and is explained to all employees.</p>
<h2>E – Excellence</h2>
<p>We don't accept "good enough" – every product and service must reach excellence. This shows in every line of code, every client meeting.</p>
<h2>R – Respect</h2>
<p>An equal work environment where every opinion is heard. Teracom does not differentiate by rank when receiving creative ideas.</p>
<h2>A – Agility</h2>
<p>In the rapidly changing technology landscape, Teracom is always ready to adapt, learn, and continuously innovate.</p>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeam, tagTeracom],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-partners.jpg',
      publishedAt: '2025-03-28',
      isFeatured: false,
      viewCount: 388,
      vi: {
        slug: 'he-thong-doi-tac-chien-luoc-cua-teracom',
        title: 'Hệ thống đối tác chiến lược của Teracom – Mạng lưới toàn cầu vì mục tiêu chung',
        excerpt: 'Teracom sở hữu mạng lưới đối tác chiến lược rộng khắp, bao gồm các tập đoàn công nghệ hàng đầu thế giới và các đối tác triển khai trong nước.',
        metaTitle: 'Đối tác chiến lược Teracom | Mạng lưới công nghệ toàn cầu',
        metaDescription: 'Tìm hiểu về hệ thống đối tác chiến lược của Teracom, bao gồm Microsoft, Cisco, AWS và hàng trăm đối tác triển khai trên toàn quốc.',
        content: `<h2>Mạng lưới Đối tác Toàn cầu</h2>
<p>Sức mạnh của Teracom không chỉ đến từ nội lực mà còn từ hệ thống đối tác chiến lược được xây dựng qua nhiều năm. Teracom tự hào là đối tác chính thức của nhiều tập đoàn công nghệ hàng đầu thế giới.</p>
<h2>Đối tác Công nghệ Hạ tầng</h2>
<ul>
  <li><strong>Cisco Systems:</strong> Gold Partner – triển khai hạ tầng mạng, bảo mật, hợp tác</li>
  <li><strong>Huawei:</strong> Premium Partner – giải pháp 5G, IoT, điện toán đám mây</li>
  <li><strong>Nokia:</strong> Authorized Partner – hạ tầng viễn thông, IP/optical networking</li>
</ul>
<h2>Đối tác Phần mềm & Cloud</h2>
<ul>
  <li><strong>Microsoft:</strong> Gold Partner – Azure, Microsoft 365, Dynamics 365</li>
  <li><strong>Amazon Web Services:</strong> Advanced Consulting Partner</li>
  <li><strong>Google Cloud:</strong> Reseller Partner</li>
  <li><strong>SAP:</strong> Partner – triển khai ERP cho doanh nghiệp lớn</li>
</ul>
<h2>Đối tác Trong nước</h2>
<p>Teracom có quan hệ đối tác với hơn 50 doanh nghiệp công nghệ trong nước, tạo thành hệ sinh thái công nghệ vững mạnh phục vụ thị trường Việt Nam.</p>`,
      },
      en: {
        slug: 'teracom-strategic-partner-network',
        title: 'Teracom\'s Strategic Partner Network – A Global Network for a Common Goal',
        excerpt: 'Teracom boasts an extensive strategic partner network, including world-leading technology corporations and domestic implementation partners.',
        content: `<h2>Global Partner Network</h2>
<p>Teracom's strength comes not only from its own capabilities but also from a strategic partner ecosystem built over many years.</p>
<h2>Infrastructure Technology Partners</h2>
<ul>
  <li><strong>Cisco Systems:</strong> Gold Partner – network infrastructure, security, collaboration</li>
  <li><strong>Huawei:</strong> Premium Partner – 5G, IoT, cloud computing solutions</li>
  <li><strong>Nokia:</strong> Authorized Partner – telecom infrastructure, IP/optical networking</li>
</ul>
<h2>Software & Cloud Partners</h2>
<ul>
  <li><strong>Microsoft:</strong> Gold Partner – Azure, Microsoft 365, Dynamics 365</li>
  <li><strong>Amazon Web Services:</strong> Advanced Consulting Partner</li>
  <li><strong>Google Cloud:</strong> Reseller Partner</li>
</ul>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagSolutions, tagTelecom],
    });

    await insertNews({
      thumbnail: '/uploads/news/teracom-csr.jpg',
      publishedAt: '2025-04-10',
      isFeatured: false,
      viewCount: 302,
      vi: {
        slug: 'trach-nhiem-xa-hoi-cua-teracom',
        title: 'Trách nhiệm xã hội của Teracom – Kinh doanh bền vững gắn với cộng đồng',
        excerpt: 'Teracom không chỉ là doanh nghiệp công nghệ mà còn là thành viên tích cực của cộng đồng, với hàng loạt chương trình CSR ý nghĩa mỗi năm.',
        metaTitle: 'Trách nhiệm xã hội Teracom | CSR & Phát triển bền vững',
        metaDescription: 'Khám phá các hoạt động trách nhiệm xã hội của Teracom: học bổng sinh viên, hỗ trợ startup công nghệ và phát triển cộng đồng.',
        content: `<h2>Triết lý Kinh doanh Bền vững</h2>
<p>Teracom tin rằng một doanh nghiệp thực sự thành công không chỉ tạo ra lợi nhuận mà còn phải tạo ra giá trị tích cực cho cộng đồng và xã hội. Đây là kim chỉ nam cho mọi hoạt động CSR của chúng tôi.</p>
<h2>Quỹ Học bổng Teracom</h2>
<p>Mỗi năm, Teracom trao 50 suất học bổng trị giá 10-20 triệu đồng/suất cho sinh viên ngành CNTT có thành tích xuất sắc và hoàn cảnh khó khăn. Chương trình đã hỗ trợ hơn 300 sinh viên kể từ năm 2015.</p>
<h2>Vườn ươm Startup Công nghệ Teracom</h2>
<p>Năm 2020, Teracom thành lập chương trình hỗ trợ startup công nghệ, cung cấp:</p>
<ul>
  <li>Không gian làm việc miễn phí tại Hà Nội và TP.HCM</li>
  <li>Hỗ trợ kỹ thuật từ đội ngũ kỹ sư Teracom</li>
  <li>Kết nối nhà đầu tư và đối tác kinh doanh</li>
  <li>Đào tạo kinh doanh và công nghệ miễn phí</li>
</ul>
<h2>Chương trình Xanh – Phát triển Bền vững</h2>
<p>Teracom cam kết đạt mức trung hòa carbon vào năm 2030 thông qua: sử dụng năng lượng tái tạo tại các văn phòng, tối ưu hóa hạ tầng server giảm tiêu thụ điện và trồng 10.000 cây xanh mỗi năm.</p>`,
      },
      en: {
        slug: 'teracom-corporate-social-responsibility',
        title: 'Teracom\'s Corporate Social Responsibility – Sustainable Business Linked to Community',
        excerpt: 'Teracom is not only a technology company but also an active community member, with a series of meaningful CSR programs each year.',
        content: `<h2>Sustainable Business Philosophy</h2>
<p>Teracom believes that a truly successful business not only generates profit but must also create positive value for the community and society.</p>
<h2>Teracom Scholarship Fund</h2>
<p>Each year, Teracom awards 50 scholarships to outstanding IT students with difficult circumstances. The program has supported over 300 students since 2015.</p>
<h2>Teracom Tech Startup Incubator</h2>
<p>In 2020, Teracom established a tech startup support program providing free workspace, technical mentorship from Teracom engineers, investor and business partner connections, and free business and tech training.</p>
<h2>Green Program – Sustainable Development</h2>
<p>Teracom is committed to achieving carbon neutrality by 2030 through renewable energy use, server infrastructure optimization, and planting 10,000 trees per year.</p>`,
      },
      categoryIds: [categoryId],
      tagIds: [tagTeracom, tagAchievement],
    });

    await queryRunner.commitTransaction();
    console.log('✅ Seed completed successfully!');
    console.log(`   Category ID: ${categoryId}`);
    console.log(`   Tags: teracom=${tagTeracom}, tech=${tagTech}, solutions=${tagSolutions}, telecom=${tagTelecom}, team=${tagTeam}, achievement=${tagAchievement}`);
    console.log('   Articles: 8 bài viết giới thiệu công ty đã được tạo.');

  } catch (err) {
    await queryRunner.rollbackTransaction();
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    await queryRunner.release();
    await AppDataSource.destroy();
  }
}

seed();
