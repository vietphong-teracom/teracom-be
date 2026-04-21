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
| `news` | Tin tức, bài viết (categories, tags, blocks, i18n, slug); `GET /public/news` kèm `section` |
| `leadership` | Ban lãnh đạo (i18n); `GET /public/leadership` kèm `section` |
| `partners` | Đối tác (i18n); `GET /public/partners` kèm `section` |
| `careers` | Tuyển dụng – tin tuyển dụng + danh mục (i18n) |
| `contacts` | Nhận form liên hệ từ website; `GET /public/contact` trả section info (tag, heading, image) |
| `products` | Sản phẩm / giải pháp công ty |
| `uploads` | Upload file lên MinIO (S3-compatible) |
| `certifications` | Chứng chỉ quốc tế – ISO, ISTQB, PMP… (categories + i18n); `GET /public/certifications` kèm `section` |
| `banners` | Banner trang chủ (i18n – title/subtitle qua `BannerTranslation`) |
| `page-sections` | Quản lý động tag/heading/image cho từng section (i18n); `findPublicByKeyOrNull` được inject vào news, partners, certifications, leadership, contact — mỗi public endpoint trả thêm field `section` |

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
```

## Architecture

NestJS + TypeORM + PostgreSQL (`125.212.225.148:5342`, DB `teracom`). i18n: `vi` (mặc định), `en`, `ja`.

- `src/base/` — shared shapes, không có business logic (entity base, DTO base, response types, i18n messages)
- `src/shared/` — utilities dùng chung (`BaseService`, `response.helper`, `tran-message`, helpers)
- `src/config/` — TypeORM DataSource cho CLI migration
- `src/database/` — `DatabaseModule` (@Global) + `TransactionService`
- `src/modules/<feature>/` — feature modules (kebab-case, số nhiều)

Global: `AnyExceptionFilter` (APP_FILTER), `JwtAuthGuard` (APP_GUARD), `SiteAccessGuard` (APP_GUARD), `LoggingInterceptor`, `ValidationPipe`.

Swagger: `http://localhost:3000/docs`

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

**Login response** trả thêm `accessibleSites: [{id, name, slug}]` — frontend dùng để hiển thị site picker.

## Rules

Toàn bộ coding rules, i18n, migration rules nằm trong `.claude/rules/`:

- `.claude/rules/coding-rules.md` — entity, DTO, service, controller, module patterns
- `.claude/rules/i18n.md` — cách dùng `transMessage()`, thêm message key mới
- `.claude/rules/migration.md` — lệnh migration, quy tắc bắt buộc
- `.claude/rules/project-structure.md` — cấu trúc thư mục đầy đủ
- `.claude/rules/do-not.md` — những điều tuyệt đối không làm
