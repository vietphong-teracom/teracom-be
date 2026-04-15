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
│       ├── common.messsge.ts
│       └── <domain>.message.ts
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
│   └── language.decorator.ts  # @Language() – đọc header accept-language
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

| Module | Chức năng |
|---|---|
| `auth` | Đăng ký, đăng nhập, refresh token, logout |
| `users` | CRUD người dùng, quản lý trạng thái |
| `chats` | Tạo/quản lý phòng chat (direct & group), WebSocket gateway |
| `messages` | Gửi/nhận tin nhắn, hỗ trợ file/image/audio |
