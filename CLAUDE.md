# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Backend API cho website giới thiệu công ty Teracom. Các domain chính:

| Module | Chức năng |
|---|---|
| `auth` | Đăng ký, đăng nhập, refresh token, logout |
| `users` | CRUD người dùng, quản lý trạng thái |
| `roles` | Quản lý vai trò (RBAC) |
| `permissions` | Quản lý quyền (RBAC) |
| `articles` | Bài viết chung (news + blog) — categories, tags, blocks, i18n, slug; `GET /public/articles` trả **flat response** (không có `translations[]`, không expose internal fields); filter `?categorySlug=<slug>` để lọc theo category; section metadata tách riêng sang module `article-sections` |
| `article-sections` | Section metadata riêng cho trang Articles (tách khỏi `page-sections`); bảng `article_sections` + `article_section_translations`; section keys hiện có: `articles-banner` (hero, có `image`), `articles-featured` (Featured News), `articles-news` (tin tức), `articles-blog` (Life at TERACOM); public endpoints `GET /public/article-sections` (tất cả active) và `GET /public/article-sections/:key` |
| `leadership` | Ban lãnh đạo (i18n); `GET /public/leadership` kèm `section` |
| `partners` | Đối tác (i18n); `GET /public/partners` kèm `section` |
| `careers` | Tuyển dụng – tin tuyển dụng + danh mục (i18n) |
| `contacts` | Nhận form liên hệ từ website; `GET /public/contact` trả section info (tag, heading, image) |
| `products` | Sản phẩm / giải pháp — section-based dynamic content; 6 bảng: `products`, `product_translations`, `product_sections`, `product_section_translations`, `product_section_items`, `product_section_item_translations`; public endpoints `GET /public/products` (kèm `section` từ page-sections key=`products`) và `GET /public/products/:slug` (trả sections đã transform); section keys: `hero`, `intro`, `challenges`, `solution`, `value` |
| `uploads` | Upload file lên MinIO (S3-compatible) |
| `certifications` | Chứng chỉ quốc tế – ISO, ISTQB, PMP… (categories + i18n); `GET /public/certifications` kèm `section` |
| `banners` | Banner trang chủ (i18n – title/subtitle qua `BannerTranslation`); public endpoint `GET /public/banners` |
| `achievements` | Thành tựu / số liệu nổi bật (icon + i18n title/subtitle); public endpoint `GET /public/achievements` |
| `page-sections` | Quản lý động tag/heading/image cho từng section (i18n); đổi tên route/tag thành **Home Sections** (admin `/home-sections`, public `/public/home-sections`); bảng DB: `home_sections` + `home_section_translations`; `findPublicByKeyOrNull(key, lang, siteId)` được inject vào partners, certifications, leadership, contact, products — mỗi public endpoint trả thêm field `section` |
| `about-us` | Trang About Us – 3 section động: `who-we-are` (body + mission/vision trong `items[]`), `values` (danh sách giá trị), `corporate-locations` (stats); public endpoints `GET /public/about-us` và `GET /public/about-us/:key` |
| `service-sections` | Section metadata riêng cho trang Services (tách khỏi `page-sections`, giống pattern `article-sections`); bảng `service_sections` + `service_section_translations`; section keys: `services-banner` (hero trang listing); public endpoints `GET /public/service-sections` (tất cả active) và `GET /public/service-sections/:key`; `findPublicByKeyOrNull()` được inject vào `PublicServicesController` |
| `services` | Trang Dịch vụ — dynamic content per service; 4 bảng: `services`, `service_translations`, `service_blocks`, `service_block_translations`; mỗi service có nhiều **blocks** với JSONB `items[]`; block keys: `hero`, `overview` (dùng `body`), `features`, `process`, `why-us`, `technologies`; JSONB item types: `card`, `numbered`, `bullet`, `stat`; admin CRUD `/services` + `/services/:id/blocks`; public `GET /public/services` (kèm `section` từ service-sections key=`services-banner`) và `GET /public/services/:slug` (trả `blocks[]` đã flatten theo lang) |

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
```

## Architecture

NestJS + TypeORM + PostgreSQL (`125.212.225.148:5342`, DB `teracom`). i18n: `vi` (mặc định), `en`, `ja`.

- `src/base/` — shared shapes, không có business logic (entity base, DTO base, response types, i18n messages)
- `src/base/swagger.helper.ts` — factory functions `SuccessOf(Dto)` và `PaginateOf(Dto)` dùng cho `@ApiOkResponse`
- `src/shared/` — utilities dùng chung (`BaseService`, `response.helper`, `tran-message`, helpers)
- `src/config/` — TypeORM DataSource cho CLI migration
- `src/database/` — `DatabaseModule` (@Global) + `TransactionService`
- `src/modules/<feature>/` — feature modules (kebab-case, số nhiều)

Global: `AnyExceptionFilter` (APP_FILTER), `JwtAuthGuard` (APP_GUARD), `SiteAccessGuard` (APP_GUARD), `PermissionGuard` (APP_GUARD), `LoggingInterceptor`, `ValidationPipe`.

Guard execution order: `JwtAuthGuard` → `SiteAccessGuard` → `PermissionGuard`

Swagger: `http://localhost:3000/docs`  
Swagger JSON: `http://localhost:3000/docs-json`  
Swagger YAML: `http://localhost:3000/docs-yaml`

## Swagger Response Pattern

Mọi endpoint **bắt buộc** khai báo `@ApiOkResponse` hoặc `@ApiCreatedResponse` để FE có đủ schema.

Dùng factory functions từ `src/base/swagger.helper.ts`:

```typescript
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';

// GET list (phân trang)
@ApiOkResponse({ type: PaginateOf(XxxResponseDto) })

// GET detail / PATCH
@ApiOkResponse({ type: SuccessOf(XxxResponseDto) })

// POST create
@ApiCreatedResponse({ type: SuccessOf(XxxResponseDto) })

// DELETE
@ApiOkResponse({ description: 'Xóa thành công' })

// Endpoint trả shape đặc biệt (có thêm field section)
@ApiOkResponse({ description: 'Mô tả rõ shape trả về' })
```

Mỗi module DTO file phải có `XxxResponseDto` class với đầy đủ `@ApiProperty` cho tất cả fields.

## CORS

Được cấu hình tại `src/main.ts`. Mặc định cho phép:
- `http://localhost:3000`, `http://localhost:3001`, `http://localhost:5173`, `http://localhost:5174`, `https://cms-new.teracom.vn`

Để thêm origin khác, set biến môi trường:
```
CORS_ORIGINS=https://teracom.vn,https://cms.teracom.vn
```

**Lưu ý:** Không dùng `origin: '*'` kết hợp `credentials: true` — browser sẽ chặn.

## Multi-Site Architecture

Backend hỗ trợ quản lý nội dung cho nhiều website từ một backend duy nhất.

**Cách hoạt động:**
- Mỗi request phải kèm header `X-Site-ID: <id>` để xác định site
- `SiteResolverMiddleware` đọc header, validate site tồn tại + active, gán `req.siteId`
- `@CurrentSite()` decorator inject `siteId` vào controller method
- `SiteAccessGuard` kiểm tra user có quyền truy cập site đó không (dựa trên bảng `user_sites`)
- Mọi bảng content đều có cột `site_id` — query luôn filter theo `siteId`

**Entities liên quan:**
- `Site` (bảng `sites`) — thông tin từng website
- `UserSite` (bảng `user_sites`) — mapping user ↔ site (nhiều-nhiều)

**Pattern bắt buộc khi thêm endpoint mới:**
```typescript
// Controller
async findAll(@Query() filter: XxxFilterDto, @Language() lang: string, @CurrentSite() siteId: number) {
  return this.service.findAll(filter, siteId);
}

// Service
async findAll(filter: XxxFilterDto, siteId: number) {
  return this.repo.createQueryBuilder('x').where('x.siteId = :siteId', { siteId })...
}

// Create phải set siteId:
const entity = this.repo.create({ ...dto, siteId });
```

**Login response** trả thêm `accessibleSites: [{id, name, slug}]` và `user.role: { id, name, displayName } | null` — mỗi user chỉ có 1 role (lấy `roles[0]`), frontend dùng `accessibleSites` để hiển thị site picker.

## RBAC (Role-Based Access Control)

Hệ thống phân quyền đã hoàn thiện. **88 permissions** đã seed vào DB.

### Cơ chế hoạt động

```
User (1 role) → Role (nhiều permissions) → PermissionGuard kiểm tra từng request
```

- `PermissionGuard` chạy sau `JwtAuthGuard`, đọc decorator `@RequirePermission` trên endpoint
- Không có decorator → cho qua (public hoặc chưa restrict)
- Super admin (role có permission `*`) → bypass tất cả
- Redis cache 5 phút, fallback DB nếu Redis unavailable

### Files quan trọng

| File | Vai trò |
|---|---|
| `src/decorators/require-permission.decorator.ts` | `@RequirePermission('resource:action')`, `@RequireRoles('role')` |
| `src/modules/auth/guards/permission.guard.ts` | Guard xử lý kiểm tra permission |
| `src/modules/users/permission-checker.service.ts` | Load permission/role names của user từ DB |
| `src/scripts/seed-rbac.ts` | Seed permissions + roles + admin user |

### Pattern bắt buộc khi thêm admin endpoint mới

```typescript
import { RequirePermission } from '../../decorators/require-permission.decorator';

@Get()
@RequirePermission('resource:read')      // Khai báo permission cần có
@ApiOkResponse({ ... })
async findAll(...) {}

// Public endpoint — KHÔNG gắn @RequirePermission:
@Get()
@Public()
async findPublic(...) {}
```

### Thêm module mới vào RBAC

1. Tạo `src/modules/<module>/<module>.permissions.ts` (theo pattern các file hiện có)
2. Import vào `src/scripts/seed-rbac.ts`, thêm vào `ALL_PERMISSIONS`
3. Gắn `@RequirePermission(...)` lên các admin endpoints
4. Chạy `npm run db:seed`

### Roles mặc định

| Role | Permissions |
|---|---|
| `super_admin` | Tất cả (wildcard `*`) |
| `admin` | Tất cả trừ `roles:delete`, `permissions:delete`, `sites:delete`, `users:delete` |

### Permission resources hiện có (88 permissions)

`users`, `roles`, `permissions`, `articles`, `article-categories`, `article-tags`, `about-us`, `achievements`, `banners`, `careers`, `career-categories`, `job-applications`, `certifications`, `certification-categories`, `contacts`, `home-sections`, `leadership`, `partners`, `products`, `service-sections`, `services`, `sites`, `uploads`

## TypeORM Gotchas

### orderBy phải dùng camelCase khi có leftJoinAndSelect + take/skip

**Bắt buộc:** Khi `createQueryBuilder` có đồng thời `leftJoinAndSelect` **và** `take()`/`skip()`, ORDER BY phải dùng **TypeScript property name (camelCase)**, không phải DB column name (snake_case).

TypeORM 0.3.x trigger một pagination subquery đặc biệt trong trường hợp này. Hàm nội bộ `createOrderByCombinedWithSelectExpression` dùng `findColumnWithPropertyPath()` để resolve column — hàm này tìm theo property name, không phải column name. Nếu ORDER BY dùng snake_case → `findColumnWithPropertyPath()` trả `undefined` → `undefined.databaseName` → **500 error**.

```typescript
// ❌ SAI — gây 500 khi có leftJoinAndSelect + take/skip
query
  .leftJoinAndSelect('c.category', 'cat')
  .take(10).skip(0)
  .orderBy('c.is_featured', 'DESC')   // snake_case → CRASH
  .addOrderBy('c.created_at', 'DESC'); // snake_case → CRASH

// ✅ ĐÚNG
query
  .leftJoinAndSelect('c.category', 'cat')
  .take(10).skip(0)
  .orderBy('c.isFeatured', 'DESC')    // camelCase → OK
  .addOrderBy('c.createdAt', 'DESC'); // camelCase → OK
```

**Lưu ý:** Nếu query không có `leftJoinAndSelect` (không có join attributes), rule này không áp dụng — TypeORM dùng raw SQL ORDER BY và snake_case hoạt động bình thường. Nhưng để nhất quán, luôn dùng camelCase trong `orderBy()`.

**File đã fix:** `src/modules/careers/careers.service.ts` — `findAll()` và `findAllApplications()`.

## Rules

Toàn bộ coding rules, i18n, migration rules nằm trong `.claude/rules/`:

- `.claude/rules/coding-rules.md` — entity, DTO, service, controller, module patterns
- `.claude/rules/i18n.md` — cách dùng `transMessage()`, thêm message key mới
- `.claude/rules/migration.md` — lệnh migration, quy tắc bắt buộc
- `.claude/rules/project-structure.md` — cấu trúc thư mục đầy đủ
- `.claude/rules/do-not.md` — những điều tuyệt đối không làm
