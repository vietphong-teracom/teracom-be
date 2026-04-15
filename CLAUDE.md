# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Backend API cho website giới thiệu công ty Teracom. Các domain chính:

| Module | Chức năng |
|---|---|
| `news` | Tin tức, bài viết |
| `services` | Dịch vụ công ty |
| `leadership` | Ban lãnh đạo |
| `partners` | Đối tác |
| `careers` | Tuyển dụng |
| `jobs` | Mô tả vị trí công việc |
| `about` | Giới thiệu công ty |
| `contacts` | Liên hệ / nhận form liên hệ |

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

NestJS + TypeORM + PostgreSQL (`125.212.225.148:5342`, DB `greentalk_claudebuild`). i18n: `vi` (mặc định), `en`, `ja`.

- `src/base/` — shared shapes, không có business logic (entity base, DTO base, response types, i18n messages)
- `src/shared/` — utilities dùng chung (`BaseService`, `response.helper`, `tran-message`, helpers)
- `src/config/` — TypeORM DataSource cho CLI migration
- `src/database/` — `DatabaseModule` (@Global) + `TransactionService`
- `src/modules/<feature>/` — feature modules (kebab-case, số nhiều)

Global: `AnyExceptionFilter` (APP_FILTER), `JwtAuthGuard` (APP_GUARD), `LoggingInterceptor`, `ValidationPipe`.

Swagger: `http://localhost:3000/docs`

## Rules

Toàn bộ coding rules, i18n, migration rules nằm trong `.claude/rules/`:

- `.claude/rules/coding-rules.md` — entity, DTO, service, controller, module patterns
- `.claude/rules/i18n.md` — cách dùng `transMessage()`, thêm message key mới
- `.claude/rules/migration.md` — lệnh migration, quy tắc bắt buộc
- `.claude/rules/project-structure.md` — cấu trúc thư mục đầy đủ
- `.claude/rules/do-not.md` — những điều tuyệt đối không làm
