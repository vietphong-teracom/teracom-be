# Database & Migration

## Kết nối

TypeORM đọc cấu hình từ `.env`; cấu hình CLI nằm tại `src/config/database.config.ts`.

- PostgreSQL: `125.212.225.148:5342`
- Database mặc định của dự án: `teracom`
- `synchronize: false` trên mọi môi trường
- Đây là database bên ngoài/có thể dùng chung. Phải có xác nhận rõ trước khi chạy migration hoặc script ghi dữ liệu.

Không ghi password vào tài liệu hoặc source.

## Lệnh

```bash
npm run db:generate <PascalCaseName>
npm run db:migrate
npm run db:revert
npm run db:show
```

## Quy tắc bắt buộc

- Không dùng `synchronize: true` trong production/staging.
- Không sửa migration đã chạy trên database thật; tạo migration tiếp nối để sửa schema.
- Kiểm tra SQL, hướng `down()` và nguy cơ mất dữ liệu trước khi chạy.
- Migration schema và script phục hồi dữ liệu phải idempotent khi có thể.
- Không xóa file migration để ép TypeORM chạy lại.
- Dùng PascalCase cho tên migration.

## Schema Drift Đã Biết

Ngày 2026-06-22, bảng `solution_translations` bị thiếu dù migration `CreateSolutionsTables1781601507862` đã được ghi nhận là đã chạy. Recovery migration `RestoreSolutionTranslations1782100000000` đã được áp dụng để tạo lại bảng, unique `(solution_id, lang)` và FK cascade tới `solutions`.

`down()` của recovery migration cố ý là no-op: migration này cũng chạy trên môi trường khỏe, nơi bảng đã tồn tại, nên rollback không được phép xóa bảng và dữ liệu sẵn có.
