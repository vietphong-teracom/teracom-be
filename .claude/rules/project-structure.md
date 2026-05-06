# Project Structure

```
src/
├── main.ts                    # Bootstrap, Swagger, CORS, global prefix, pipes
├── app.module.ts              # Root module
├── app.controller.ts          # Health check GET /health
├── app.service.ts
│
├── base/                      # Shared base classes & response shapes (KHÔNG chứa business logic)
│   ├── base.entity.ts         # BaseEntity: createdAt, updatedAt, createdBy, updatedBy, deletedAt
│   ├── base.dto.ts            # PaginationDto, PaginationResponseDto<T>
│   ├── common-response.ts     # CommonResponse, PaginateResponse, SuccessResponse, ErrorResponse
│   ├── message.respone.ts     # Index toàn bộ message keys
│   └── message/               # Message strings theo domain (i18n)
│       ├── auth.message.ts
│       ├── common.message.ts
│       ├── users.message.ts
│       ├── roles.message.ts
│       ├── permissions.message.ts
│       ├── news.message.ts
│       ├── leadership.message.ts
│       ├── partners.message.ts
│       ├── careers.message.ts
│       ├── contacts.message.ts
│       ├── products.message.ts
│       └── certifications.message.ts
│
├── config/
│   └── database.config.ts     # TypeORM DataSource cho CLI migration
│
├── database/
│   ├── database.module.ts     # Global TypeORM module (@Global)
│   └── transaction.service.ts # TransactionService – export từ DatabaseModule
│
├── decorators/
│   ├── public.decorator.ts    # @Public() – bypass AuthGuard
│   ├── userProfile.decorator.ts # @UserProfile() – inject req.user vào param
│   ├── language.decorator.ts  # @Language() – đọc header accept-language
│   └── current-site.decorator.ts # @CurrentSite() – inject req.siteId; @CurrentSiteOptional() – nullable
│
├── middlewares/
│   └── site-resolver.middleware.ts # Đọc X-Site-ID header, validate site, gán req.siteId
│
├── filters/
│   └── any-exception.filter.ts # Global exception filter – format lỗi chuẩn
│
├── interceptors/
│   └── logging.interceptor.ts  # Global logging: method, url, status, thời gian
│
├── migrations/                 # TypeORM migrations (auto-generated, KHÔNG sửa tay)
│   └── <timestamp>-<Name>.ts
│
├── scripts/
│   └── generateMigration.js    # Wrapper lệnh typeorm migration:generate
│
├── shared/                     # Utility functions dùng chung giữa các module
│   ├── base.service.ts         # BaseService abstract – helper paginate<T>()
│   ├── helper.ts               # Pure utilities (date, string, ...)
│   ├── response.helper.ts      # Build response objects
│   ├── tran-message.ts         # transMessage(lang, 'DOMAIN.KEY') – i18n lookup
│   ├── timeKeeping.helper.ts   # Tính toán chấm công
│   └── common.shared.ts        # Enum, hằng số dùng chung
│
└── modules/                    # Feature modules (kebab-case, số nhiều)
    └── <feature>/
        ├── <feature>.module.ts
        ├── <feature>.entity.ts
        ├── <feature>.dto.ts
        ├── <feature>.service.ts
        ├── <feature>.controller.ts
        ├── <feature>.enum.ts        # (tuỳ chọn)
        ├── <feature>.interface.ts   # (tuỳ chọn) – JSONB / complex type
        ├── <feature>-cron.service.ts # (tuỳ chọn) – Scheduled jobs
        └── <feature>.gateway.ts     # (tuỳ chọn) – WebSocket
```

## Quy tắc đặt tên thư mục module

- Dùng **kebab-case**, số nhiều: `users`, `chats`, `work-shifts`
- Tên file bên trong dùng cùng prefix với tên thư mục

## Module hiện có

| Module | Entities chính | Ghi chú |
|---|---|---|
| `auth` | `RefreshToken` | JWT access + refresh token; login response trả `accessibleSites` |
| `users` | `User` | CRUD, soft delete |
| `roles` | `Role` | RBAC |
| `permissions` | `Permission` | RBAC, HTTP method + path |
| `sites` | `Site`, `UserSite` | Multi-site management; guard `site-access.guard.ts`; `Site.config` JSONB `{ contact: { phone, email, facebook, linkedin, youtube, gmail } }` — không dùng `@ValidateNested` trên `config`, chỉ dùng `SiteConfigDto`/`SiteContactConfigDto` để document Swagger; public `GET /public/site` trả thông tin site hiện tại kèm `branches[]` grouped by country (inject `BranchesService`, gọi `Promise.all`); `lang` chỉ đọc từ `Accept-Language` header |
| `articles` | `Article`, `ArticleTranslation`, `ArticleBlock`, `ArticleCategory`, `ArticleCategoryTranslation`, `ArticleTag` | i18n, slug, blocks, categories, tags; routes: `/articles`, `/article-categories`, `/article-tags`; public endpoints: `GET /public/articles` (flat response — `PublicArticleItemDto`, filter `?categorySlug=<slug>` / `?isFeatured=true`), `GET /public/articles/slug/:slug`, `GET /public/articles/:id` (flat `PublicArticleDetailDto` kèm `blocks[]`); **không** kèm section trong response — FE gọi `article-sections` riêng |
| `article-sections` | `ArticleSection`, `ArticleSectionTranslation` | Section metadata cho trang Articles (tách khỏi `page-sections`); bảng: `article_sections`, `article_section_translations`; `image` lưu ở bảng cha; section keys hiện có (site 1): `articles-banner` (hero image đã set), `articles-featured`, `articles-news`, `articles-blog`; admin CRUD tại `/article-sections`; public: `GET /public/article-sections` (tất cả active, flat), `GET /public/article-sections/:key`; service method `findPublicByKeyOrNull(key, lang, siteId)` và `findPublicList(lang, siteId)` |
| `leadership` | `Leadership`, `LeadershipTranslation` | i18n |
| `partners` | `Partner`, `PartnerTranslation` | i18n |
| `careers` | `Career`, `CareerTranslation`, `CareerBlock`, `CareerCategory`, `CareerCategoryTranslation`, `JobApplication` | 5 bảng; `CareerBlock` giống `ArticleBlock`: `type` enum `richtext\|image\|video\|quote\|divider`, có `content`, `caption`, `metadata` JSONB; `CareerTranslation` **không** có description/requirements/benefits (đã chuyển sang blocks); PATCH `blocks` → replace-all; `CareerBlockType` và `CareerStatus`, `JobType`, `ApplicationStatus` trong `careers.enum.ts`; admin CRUD `/careers`, `/career-categories`, `/job-applications`; public `GET /careers` (list kèm `blocks`, filter `?lang=`, `?isFeatured=`, `?categoryId=`, `?status=`, `?jobType=`), `GET /careers/by-slug/:slug` |
| `contacts` | `Contact` | Nhận form từ website; `PublicContactsController` tại `/public/contact` trả section info (tag, heading, image) |
| `products` | `Product`, `ProductTranslation`, `ProductSection`, `ProductSectionTranslation`, `ProductSectionItem`, `ProductSectionItemTranslation` | Section-based dynamic content — 6 bảng; enums: `ProductStatus` (draft/published/archived), `ProductSectionItemType` (bullet/stat/card/numbered/link); **5 section keys cố định** (FE hardcode, không để user nhập tự do): `hero` (image đơn + cta), `intro` (images[] collage + body + bullet/stat items), `challenges` (card items có icon), `solution` (bullet items + link items grouped), `value` (image đơn + numbered items + cta); section `solution` transform: `bullet` → `bullets[]`, `link` grouped by `groupKey` → `panel.groups[]` via `groupLinkItems()`; `images` JSONB `string[]` trên `product_sections` cho gallery; `group_key`/`group_label` trên item cho utility card grouping; admin CRUD `/products`; section CRUD `POST/PATCH/DELETE /products/:id/sections`; item CRUD `POST/PATCH/DELETE /products/:id/sections/:sectionId/items`; tất cả response tạo/sửa section & item trả toàn bộ product (không cần GET lại); public `GET /public/products` (kèm `section` key=`products`) và `GET /public/products/:slug` (sections đã transform, filter theo lang) |
| `uploads` | _(no entity)_ | Upload file lên MinIO, trả về URL |
| `certifications` | `Certification`, `CertificationTranslation`, `CertificationCategory`, `CertificationCategoryTranslation` | i18n; public endpoint tại `/public/certifications` trả về danh sách nhóm theo category |
| `banners` | `Banner`, `BannerTranslation` | i18n — `title`/`subtitle` nằm trong bảng `banner_translations`; public endpoint tại `/public/banners` |
| `achievements` | `Achievement`, `AchievementTranslation` | Thành tựu / số liệu (icon + i18n title/subtitle); public endpoint `GET /public/achievements` |
| `page-sections` | `PageSection`, `PageSectionTranslation` | Quản lý động nội dung section (tag, heading, subheading, image); bảng DB đã đổi thành `home_sections` + `home_section_translations`; routes: admin `/home-sections`, public `/public/home-sections`; `findPublicByKeyOrNull(key, lang, siteId)` được inject vào partners, certifications, leadership, contact, products để trả thêm `section` |
| `about-us` | `AboutSection`, `AboutSectionTranslation` | Trang About Us — 4 section keys: `who-we-are` (tag, heading, body; items gồm mission+vision sub-sections với `type/heading/image/points[]`), `values` (items: title+description), `corporate-locations` (items: number+label), `company-info` (thông tin tổng quan công ty: heading + body, không dùng items); trường `images` (**JSONB `string[]`**, nullable) trên bảng cha `about_sections` — dùng chung cho tất cả section keys; public endpoints `GET /public/about-us` và `GET /public/about-us/:key`; `AboutSectionItem` interface tại `about-us.interface.ts` |
| `service-sections` | `ServiceSection`, `ServiceSectionTranslation` | Section metadata cho trang Services listing (giống pattern `article-sections`); bảng: `service_sections`, `service_section_translations`; section key: `services-banner`; admin CRUD `/service-sections`; public `GET /public/service-sections` và `GET /public/service-sections/:key`; `findPublicByKeyOrNull()` inject vào `PublicServicesController` |
| `services` | `Service`, `ServiceTranslation`, `ServiceBlock`, `ServiceBlockTranslation` | Trang Dịch vụ — 4 bảng; mỗi service có nhiều blocks với JSONB `items[]`; block keys: `hero`, `overview` (dùng `body` thay items), `features` (card), `process` (numbered), `why-us` (bullet), `technologies` (stat); `ServiceBlockItem` interface tại `services.interface.ts`; admin CRUD `/services` + block endpoints `/services/:id/blocks`; public `GET /public/services` (kèm section) và `GET /public/services/:slug` (trả `blocks[]` flatten) |
| `company-profiles` | `CompanyProfile`, `CompanyProfileTranslation`, `ProfileDownloadLog` | File tải xuống (PDF) profile công ty — 3 bảng: `company_profiles`, `company_profile_translations`, `profile_download_logs`; `CompanyProfileType` enum `company\|product\|technical\|other` tại `company-profiles.enum.ts`; mỗi translation có `label` (nhãn nút) + `fileUrl` (URL PDF trên MinIO); luồng upload: presign qua `/uploads/presign` → upload PDF → lưu `fileUrl` vào translation; admin CRUD `/company-profiles` (filter `?type=&isActive=&lang=`); PATCH `/:id/order` để đổi thứ tự; admin `GET /company-profiles/download-logs` (filter `?search=&profileType=&lang=`, permission `profile-download-logs:read`) — xem log lượt tải; public `GET /public/company-profiles` (list, chỉ active, filter `?type=&lang=`); public `POST /public/company-profiles/download` (body: `{ fullName, companyName?, phone, email, type?, lang? }`) → lưu log → trả `{ url: fileUrl }` để FE trigger download |
| `branches` | `Branch`, `BranchTranslation` | Các chi nhánh công ty — 2 bảng: `branches`, `branch_translations`; trường `country` (varchar `vi`/`ja`/...) dùng để group FE; `foundedAt` (varchar: `12/2019`), `employeeCount` (int); translation: `name`, `address`, `ceoName`, `businessAreas` (text), `subBranch` (**JSONB `string[]`** — migration `BranchSubBranchToJsonb`); admin CRUD `/branches` (filter `?country=&isActive=&lang=`); admin `findAll` không gửi `?lang=` → trả đủ tất cả translations; PATCH `/:id/order`; public `GET /public/branches?lang=vi` trả **array grouped by country, sort theo `order` ASC**: `[{ country: 'vi', branches: [...] }, { country: 'ja', branches: [...] }]` |
