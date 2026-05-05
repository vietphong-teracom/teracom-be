# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc với repo này.

## Project

Backend API cho website giới thiệu công ty Teracom. i18n: `vi` (mặc định), `en`, `ja`.

| Module | Chức năng |
|---|---|
| `auth` | Đăng nhập, refresh token, logout; login response trả `accessibleSites` + `user.role` |
| `users` | CRUD người dùng, soft delete |
| `roles` | Quản lý vai trò (RBAC) |
| `permissions` | Quản lý quyền (RBAC) |
| `articles` | Bài viết (news + blog) — categories, tags, blocks, i18n, slug; `GET /public/articles` trả **flat response** (không expose `translations[]`); filter `?categorySlug=`, `?isFeatured=true`; section metadata tách sang `article-sections` |
| `article-sections` | Section metadata trang Articles; bảng `article_sections` + `article_section_translations`; keys: `articles-banner`, `articles-featured`, `articles-news`, `articles-blog`; public `GET /public/article-sections` và `GET /public/article-sections/:key` |
| `careers` | Tuyển dụng — **5 bảng**: `careers`, `career_translations`, `career_blocks`, `career_categories`, `career_category_translations`; `CareerBlock` dùng editor giống `ArticleBlock`: `type` enum `richtext\|image\|video\|quote\|divider`, có `content` (text), `caption`, `metadata` (JSONB); `CareerTranslation` **không** có description/requirements/benefits — toàn bộ nội dung mô tả job nằm trong `blocks[]`; PATCH `blocks` → replace-all (xóa + insert lại); admin CRUD `/careers`, `/career-categories`, `/job-applications`; public `GET /careers` (list kèm `blocks`), `GET /careers/by-slug/:slug` |
| `contacts` | Nhận form liên hệ; `GET /public/contact` trả section info |
| `leadership` | Ban lãnh đạo (i18n); `GET /public/leadership` kèm `section` |
| `partners` | Đối tác (i18n); `GET /public/partners` kèm `section` |
| `certifications` | Chứng chỉ ISO/ISTQB/PMP (categories + i18n); `GET /public/certifications` kèm `section` |
| `banners` | Banner trang chủ (i18n); `GET /public/banners` |
| `achievements` | Thành tựu / số liệu (icon + i18n); `GET /public/achievements` |
| `page-sections` | Section metadata động (tag/heading/image, i18n); route alias **Home Sections**: admin `/home-sections`, public `/public/home-sections`; DB: `home_sections` + `home_section_translations`; `findPublicByKeyOrNull(key, lang, siteId)` inject vào partners, certifications, leadership, contact, products |
| `about-us` | Trang About Us — section keys: `who-we-are`, `values`, `corporate-locations`, `company-info` (thông tin tổng quan công ty: heading + body + images); `images` lưu dạng **JSONB `string[]`** trên bảng cha `about_sections` (thay `varchar` cũ — migration `AboutSectionImageToJsonb`); public `GET /public/about-us` và `GET /public/about-us/:key` |
| `products` | Sản phẩm — section-based dynamic content; 6 bảng; section keys: `hero`, `intro`, `challenges`, `solution`, `value`; `solution` transform sang `{ bullets[], panel: { groups[] } }`; public `GET /public/products` và `GET /public/products/:slug` |
| `service-sections` | Section metadata trang Services; key: `services-banner`; public `GET /public/service-sections` và `GET /public/service-sections/:key` |
| `services` | Trang Dịch vụ — 4 bảng; blocks với JSONB `items[]`; block keys: `hero`, `overview`, `features`, `process`, `why-us`, `technologies`; public `GET /public/services` và `GET /public/services/:slug` |
| `company-profiles` | File tải xuống (PDF) của công ty — **2 bảng**: `company_profiles`, `company_profile_translations`; `type` enum `company\|product\|technical\|other`; mỗi translation có `label` (tên nút) + `fileUrl` (URL PDF); luồng: upload PDF qua `/uploads/presign` → lưu URL vào translation; admin CRUD `/company-profiles`; public `GET /public/company-profiles` (list, chỉ active, sort theo `order`); public `GET /public/company-profiles/download?type=company&lang=vi` → **redirect 302 đến fileUrl** của profile active đầu tiên khớp type+lang |
| `branches` | Các chi nhánh công ty — **2 bảng**: `branches`, `branch_translations`; `country` (varchar: `vi`, `ja`, ...) để group trên FE; `foundedAt` (varchar: `12/2019`), `employeeCount`; translation có `name`, `address`, `ceoName`, `businessAreas`, `subBranch` (**JSONB `string[]`** — nhiều địa chỉ chi nhánh con); admin CRUD `/branches` (filter `?country=&isActive=&lang=`); **admin `findAll` không gửi `?lang=` → trả đủ tất cả translations**; PATCH `/:id/order`; public `GET /public/branches?lang=vi` trả **grouped by country, sort theo `order` ASC**: `[{ country, branches[] }]` |
| `uploads` | Upload file lên MinIO (S3-compatible) |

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
npm run db:seed:about-us               # seed khung dữ liệu trang About Us (4 sections, idempotent)
npm run db:seed:branches               # seed chi nhánh VN + JP (idempotent, upsert theo country)
npm run db:seed:news                   # seed bài viết mẫu
npm run db:patch:branches              # patch business_areas cho branch id=3,4 (fix data cũ bị cụt)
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

@ApiOkResponse({ type: PaginateOf(XxxResponseDto) })   // GET list phân trang
@ApiOkResponse({ type: SuccessOf(XxxResponseDto) })    // GET detail / PATCH
@ApiCreatedResponse({ type: SuccessOf(XxxResponseDto) }) // POST create
@ApiOkResponse({ description: 'Xóa thành công' })      // DELETE
```

Mỗi module phải có `XxxResponseDto` với đầy đủ `@ApiProperty`.

## CORS

Mặc định: `localhost:3000/3001/5173/5174`, `https://cms-new.teracom.vn`, `https://new.teracom.vn`, `https://new-dev.teracom.vn`.  
Thêm origin: `CORS_ORIGINS=https://teracom.vn,https://cms.teracom.vn`  
**Không dùng** `origin: '*'` với `credentials: true`.

## Multi-Site

Header `X-Site-ID: <id>` bắt buộc trên mọi request. `SiteResolverMiddleware` validate và gán `req.siteId`.

```typescript
// Controller — luôn nhận @CurrentSite()
async findAll(@Query() filter: XxxFilterDto, @Language() lang: string, @CurrentSite() siteId: number) {}

// Service — luôn filter theo siteId
this.repo.createQueryBuilder('x').where('x.siteId = :siteId', { siteId })

// Create — luôn set siteId
const entity = this.repo.create({ ...dto, siteId });
```

## RBAC

**96 permissions** đã seed. Guard đọc `@RequirePermission('resource:action')` trên mỗi endpoint. Super admin (wildcard `*`) bypass tất cả. Redis cache 5 phút.

```typescript
@Get()
@RequirePermission('resource:read')   // admin endpoint
async findAll(...) {}

@Get('public')
@Public()                             // public — KHÔNG gắn @RequirePermission
async findPublic(...) {}
```

**Thêm module vào RBAC:** tạo `<module>.permissions.ts` → import vào `seed-rbac.ts` → `npm run db:seed`.

| Role | Permissions |
|---|---|
| `super_admin` | Wildcard `*` |
| `admin` | Tất cả trừ `roles:delete`, `permissions:delete`, `sites:delete`, `users:delete` |

**Resources hiện có:** `users`, `roles`, `permissions`, `articles`, `article-categories`, `article-tags`, `about-us`, `achievements`, `banners`, `careers`, `career-categories`, `job-applications`, `certifications`, `certification-categories`, `contacts`, `home-sections`, `leadership`, `partners`, `products`, `service-sections`, `services`, `sites`, `uploads`, `company-profiles`, `branches`

## TypeORM Gotchas

**`orderBy` phải dùng camelCase khi có `leftJoinAndSelect` + `take/skip`.**

TypeORM 0.3.x dùng pagination subquery trong trường hợp này và resolve column theo property name — snake_case gây `undefined.databaseName` → 500 error.

```typescript
// ❌ SAI
.orderBy('c.is_featured', 'DESC').addOrderBy('c.created_at', 'DESC')

// ✅ ĐÚNG
.orderBy('c.isFeatured', 'DESC').addOrderBy('c.createdAt', 'DESC')
```

Luôn dùng camelCase trong `orderBy()` để nhất quán.

**Admin `findOne` phải trả TẤT CẢ translations — không được filter theo lang.**

Admin detail endpoint (GET `/:id`) dùng để CMS edit dữ liệu đa ngôn ngữ. Nếu filter `t.lang = :lang` thì CMS chỉ thấy 1 ngôn ngữ, mất trắng nội dung các ngôn ngữ còn lại.

```typescript
// ❌ SAI — admin findOne bị mất translations của các lang khác
async findOne(id, lang, siteId) {
  return this.repo.createQueryBuilder('x')
    .leftJoinAndSelect('x.translations', 't', 't.lang = :lang', { lang }) // SAI
    .where('x.id = :id', { id })
    .getOne();
}

// ✅ ĐÚNG — admin findOne trả đủ tất cả translations
async findOne(id, lang, siteId) {
  return this.repo.createQueryBuilder('x')
    .leftJoinAndSelect('x.translations', 't') // không filter lang
    .where('x.id = :id', { id })
    .getOne();
}
```

Quy tắc áp dụng nhất quán:
- **Admin `findOne`**: KHÔNG filter lang trên join translations (kể cả category translations, blocks)
- **Admin `findAll`**: filter lang **có điều kiện** — nếu `?lang=` được gửi lên thì filter, nếu không thì trả đủ tất cả translations

```typescript
// ✅ ĐÚNG — admin findAll: trả đủ tất cả khi không gửi ?lang=
async findAll(filter: FilterDto, siteId: number) {
  const lang = filter.lang; // undefined nếu không gửi
  qb.leftJoinAndSelect('x.translations', 't',
    lang ? 't.lang = :lang' : undefined,
    lang ? { lang } : undefined,
  );
}
```

- **Public endpoints**: LUÔN filter lang — FE chỉ cần 1 ngôn ngữ (`lang = filter.lang ?? headerLang`)

## Rules

Chi tiết trong `.claude/rules/`:

| File | Nội dung |
|---|---|
| `coding-rules.md` | Entity, DTO, service, controller, module patterns; public endpoint + section metadata pattern; block-based content patterns |
| `i18n.md` | `transMessage()`, thêm message key mới |
| `migration.md` | Lệnh migration, quy tắc bắt buộc |
| `project-structure.md` | Cấu trúc thư mục, danh sách module và entities |
| `do-not.md` | Những điều tuyệt đối không làm |
