# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc với repo này.

## Project

Backend API cho website giới thiệu công ty Teracom. i18n: `vi` (mặc định), `en`, `ja`.

| Module             | Routes chính                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth`             | POST `/auth/login`, `/auth/refresh`, `/auth/logout`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `users`            | CRUD `/users` (soft delete)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `roles`            | CRUD `/roles`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `permissions`      | CRUD `/permissions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `articles`         | Admin `/articles`, `/article-categories`, `/article-tags`; public `GET /public/articles` (flat response, filter `?categorySlug=&isFeatured=`), `GET /public/articles/:id`, `GET /public/articles/slug/:slug`, `GET /public/article-categories`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `careers`          | Admin+public `/careers` (filter `?lang=&isFeatured=&categoryId=&status=&jobType=`), `/careers/by-slug/:slug`; admin `/career-categories`, `/job-applications`; public `POST /job-applications`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `contacts`         | `POST /contacts` (public form); admin `GET /contacts`; `GET /public/contact` (section info)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `leadership`       | Admin `/leadership`; `GET /public/leadership` (kèm `section`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `partners`         | Admin `/partners`; `GET /public/partners` (kèm `section`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `certifications`   | Admin `/certifications`, `/certification-categories`; `GET /public/certifications` (kèm `section`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `banners`          | Admin `/banners`; `GET /public/banners`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `achievements`     | Admin `/achievements`; `GET /public/achievements`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `page-sections`    | Admin `/home-sections`; `GET /public/home-sections`, `GET /public/home-sections/:key`; `findPublicByKeyOrNull(key, lang, siteId)` inject vào partners, certifications, leadership, contact, products; **fields**: `images` JSONB `{ id, url, order }[]` trên bảng cha; `content` (HTML) + `items` JSONB `{ id?, group?, icon?, title?, description? }[]` trên translation                                                                                                                                                                                                                                                                                                                                                              |
| `about-us`         | Admin `/about-us`; `GET /public/about-us`, `GET /public/about-us/:key`; section keys: `who-we-are`, `values`, `corporate-locations`, `company-info`, `careers` (migrated from page-sections); parent fields: `image` (banner), `images` JSONB `{ id, url, order }[]`; translation items hỗ trợ `id`, `group`, `icon`, `title`, `description`; seed: `npm run db:seed:about-us`                                                                                                                                                                                                                                                                                                                                                         |
| `products`         | Admin CRUD `/products`; section CRUD `POST/PATCH/DELETE /products/:id/sections`; response tạo/sửa section trả **toàn bộ product**; public `GET /public/products` (kèm `section` key=`products`), `GET /public/products/:slug` (sections filter `isActive=true`); **5 section keys cố định** (FE hardcode): `hero`, `intro`, `challenges`, `solution`, `value`; items lưu JSONB trong `product_section_translations` — interface `GenericItem { id?, type?, icon?, title?, description?, content? }`, BE tự sinh UUID; `ProductSectionTranslation` fields: `tag`, `title`, `description`, `content` (HTML), `ctaLabel`, `ctaUrl`, `items[]`; `ProductSection` fields: `isActive`, `image`, `images[]`, `video`                          |
| `services`         | Admin CRUD `/services`; block CRUD `POST/PATCH/DELETE /services/:id/blocks`; response tạo/sửa block trả **toàn bộ service**; public `GET /public/services` (list, không có `section`), `GET /public/services/:slug` (blocks filter `isActive=true`); **6 block keys**: `hero`, `overview` (dùng `content` HTML), `features` (card items), `process` (numbered items), `why-us` (bullet items), `technologies` (stat items); items lưu JSONB — interface `ServiceBlockItem { id?, type?, icon?, title?, description?, content? }`, BE tự sinh UUID; `ServiceBlockTranslation` fields: `tag`, `title`, `description`, `content` (HTML), `ctaLabel`, `ctaUrl`, `items[]`; `ServiceBlock` fields: `isActive`, `image`, `images[]`, `video` |
| `solutions`        | Admin CRUD `/solutions`, `/solution-groups`; section CRUD `POST/PATCH/DELETE /solutions/:id/sections`; public `GET /public/solutions`, `GET /public/solutions/:slug`, `GET /public/solution-groups`; 11 section keys trong `SolutionSectionKey`; RBAC resources: `solutions`, `solution-groups`; chi tiết schema, dữ liệu và recovery: `docs/module-solutions.md`                                                                                                                                                                                                                                                                                                                                                                      |
| `company-profiles` | Admin `/company-profiles`, `GET /company-profiles/download-logs` (filter `?search=&profileType=&lang=`); public `GET /public/company-profiles`; `POST /public/company-profiles/download` (body: `fullName, companyName, phone, email, type, lang` → trả `{ url }` để FE trigger download, lưu log vào `profile_download_logs`); `type` enum: `company\|product\|technical\|other`; permission mới: `profile-download-logs:read`                                                                                                                                                                                                                                                                                                        |
| `branches`         | Admin `/branches`; `GET /public/branches?lang=vi` → grouped by country; `subBranch` JSONB `string[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sites` (public)   | `GET /public/site` → thông tin site hiện tại kèm `branches[]` grouped by country; không cần auth; `lang` đọc từ `Accept-Language` header; `Site.config` JSONB chứa `{ contact: { phone, email, facebook, linkedin, youtube, gmail } }` — không validate nested, chỉ dùng Swagger schema để document                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `uploads`          | Upload MinIO (S3-compatible)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Commands

```bash
npm run start:dev
npm run build
npm run lint
npm run test
npm run db:generate <PascalCaseName>   # tạo migration mới
npm run db:migrate                     # chạy migration
npm run db:revert                      # rollback migration gần nhất
npm run db:show                        # xem trạng thái
npm run db:seed                        # seed permissions, roles, admin user (idempotent)
npm run db:seed:about-us               # seed khung dữ liệu trang About Us
npm run db:seed:branches               # seed chi nhánh VN + JP
npm run db:seed:news                   # seed bài viết mẫu
npm run db:seed:product-videosnap      # seed product Videosnap (5 sections vi/en/ja)
npm run db:seed:service-ptpm           # seed service Phát triển phần mềm (6 blocks vi/en/ja)
npm run db:seed:solution-ioc           # seed solution Tổng thể IOC
npm run db:restore:solution-translations # phục hồi translations theo slug, idempotent, site 1
npm run db:patch:branches              # patch business_areas cho branch id=3,4
```

## Architecture

NestJS + TypeORM + PostgreSQL (`125.212.225.148:5342`, DB `teracom`).

```
src/
├── base/          # Shared shapes — entity base, DTO base, response types, i18n messages
│   └── swagger.helper.ts   # SuccessOf(Dto), PaginateOf(Dto)
├── shared/        # Utilities — BaseService, response.helper, tran-message
├── config/        # TypeORM DataSource cho CLI migration
├── database/      # DatabaseModule (@Global) + TransactionService
├── decorators/    # @Public, @Language, @CurrentSite, @UserProfile, @RequirePermission
├── middlewares/   # SiteResolverMiddleware (đọc X-Site-ID header)
├── filters/       # AnyExceptionFilter (global)
├── interceptors/  # LoggingInterceptor (global)
└── modules/<feature>/
```

**Global guards** (thứ tự): `JwtAuthGuard` → `SiteAccessGuard` → `PermissionGuard`

Swagger: `http://localhost:3000/docs`

## Swagger Response Pattern

```typescript
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';

@ApiOkResponse({ type: PaginateOf(XxxResponseDto) })    // GET list phân trang
@ApiOkResponse({ type: SuccessOf(XxxResponseDto) })     // GET detail / PATCH
@ApiCreatedResponse({ type: SuccessOf(XxxResponseDto) }) // POST create
@ApiOkResponse({ description: 'Xóa thành công' })       // DELETE
```

## CORS

Mặc định: `localhost:3000/3001/5173/5174`, `https://cms-new.teracom.vn`, `https://new.teracom.vn`, `https://new-dev.teracom.vn`.  
Thêm origin: `CORS_ORIGINS=https://teracom.vn,https://cms.teracom.vn`  
**Không dùng** `origin: '*'` với `credentials: true`.

## Multi-Site

Header `X-Site-ID: <id>` bắt buộc trên mọi request. `SiteResolverMiddleware` validate và gán `req.siteId`.

```typescript
async findAll(@Query() filter: XxxFilterDto, @Language() lang: string, @CurrentSite() siteId: number) {}

this.repo.createQueryBuilder('x').where('x.siteId = :siteId', { siteId })

const entity = this.repo.create({ ...dto, siteId });
```

## RBAC

**109 permissions** được khai báo trong source. Guard đọc `@RequirePermission('resource:action')`. Super admin (wildcard `*`) bypass tất cả.

```typescript
@Get() @RequirePermission('resource:read')  // admin
@Get() @Public()                            // public — KHÔNG gắn @RequirePermission
```

**Thêm module vào RBAC:** tạo `<module>.permissions.ts` → import vào `seed-rbac.ts` → `npm run db:seed`.

**29 resources hiện có:** `about-us`, `achievements`, `article-categories`, `articles`, `article-tags`, `banners`, `branches`, `career-categories`, `careers`, `certification-categories`, `certifications`, `company-profiles`, `contacts`, `domains`, `home-sections`, `job-applications`, `leadership`, `partners`, `permissions`, `products`, `profile-download-logs`, `roles`, `service-groups`, `services`, `sites`, `solution-groups`, `solutions`, `uploads`, `users`.

## TypeORM Gotchas

**1. `orderBy` phải dùng camelCase khi có `leftJoinAndSelect` + `take/skip`.**

TypeORM 0.3.x pagination subquery resolve column theo property name — snake_case → `undefined.databaseName` → 500.

```typescript
// ❌  .orderBy('c.is_featured', 'DESC')
// ✅  .orderBy('c.isFeatured', 'DESC')
```

**2. Admin `findOne` KHÔNG filter lang — trả tất cả translations.**

CMS cần đủ tất cả ngôn ngữ để edit. Filter lang → mất nội dung các lang khác.

```typescript
// ❌  .leftJoinAndSelect('x.translations', 't', 't.lang = :lang', { lang })
// ✅  .leftJoinAndSelect('x.translations', 't')
```

**3. Admin `findAll`: filter lang có điều kiện; public `findAll`: LUÔN filter lang.**

```typescript
// Admin — chỉ filter khi ?lang= được gửi
const lang = filter.lang;
qb.leftJoinAndSelect(
  'x.translations',
  't',
  lang ? 't.lang = :lang' : undefined,
  lang ? { lang } : undefined,
);

// Public — merge header + query param, luôn filter
lang = filter.lang ?? lang; // merge TRƯỚC, dùng cho TẤT CẢ joins
qb.leftJoinAndSelect('x.translations', 't', 't.lang = :lang', { lang });
```

**4. `solution_translations` từng bị schema drift trên DB `teracom`.**

Migration `1782100000000-RestoreSolutionTranslations` đã tạo lại bảng ngày 2026-06-22. Không sửa/xóa migration này. Dữ liệu được phục hồi bằng `npm run db:restore:solution-translations`; xem trạng thái field còn thiếu tại `docs/module-solutions.md`.

Chi tiết và anti-patterns: xem `.claude/rules/coding-rules.md` và `.claude/rules/do-not.md`.

## Rules

Chi tiết trong `.claude/rules/`:

| File                   | Nội dung                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `coding-rules.md`      | Entity, DTO, service, controller, module patterns; i18n lang propagation; public endpoint + section metadata pattern; block-based content patterns |
| `i18n.md`              | `transMessage()`, thêm message key mới                                                                                                             |
| `migration.md`         | Lệnh migration, quy tắc bắt buộc                                                                                                                   |
| `project-structure.md` | Cấu trúc thư mục, danh sách module và entities                                                                                                     |
| `do-not.md`            | Những điều tuyệt đối không làm                                                                                                                     |
