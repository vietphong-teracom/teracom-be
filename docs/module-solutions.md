# Module Solutions

## Phạm Vi

Module quản lý nhóm giải pháp, giải pháp và các block nội dung đa ngôn ngữ theo site.

| Nhóm API        | Endpoints                                                                             |
| --------------- | ------------------------------------------------------------------------------------- |
| Admin groups    | CRUD `/solution-groups`                                                               |
| Admin solutions | CRUD `/solutions`                                                                     |
| Admin blocks    | `POST /solutions/:id/sections`, `PATCH/DELETE /solutions/:id/sections/:sectionId`     |
| Public          | `GET /public/solution-groups`, `GET /public/solutions`, `GET /public/solutions/:slug` |

Admin endpoints dùng `@RequirePermission`; public endpoints dùng `@Public()`.

## RBAC

- `solutions:read`, `solutions:create`, `solutions:update`, `solutions:delete`
- `solution-groups:read`, `solution-groups:create`, `solution-groups:update`, `solution-groups:delete`
- Thêm/xóa/update block đều dùng `solutions:update`.
- Khai báo tại `src/modules/solutions/solutions.permissions.ts`, đã aggregate trong `src/scripts/seed-rbac.ts`.

## Schema

| Bảng                          | Nội dung chính                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `solution_groups`             | `site_id`, `slug`, `icon`, `order`, soft delete                                                                    |
| `solution_group_translations` | `group_id`, `lang`, `name`, `description`; unique `(group_id, lang)`                                               |
| `solutions`                   | `site_id`, `group_id`, `slug`, `thumbnail`, `icon`, `order`, `status`; group bắt buộc                              |
| `solution_translations`       | `solution_id`, `lang`, `name`, `short_description`, `meta_title`, `meta_description`; unique `(solution_id, lang)` |
| `solution_blocks`             | `solution_id`, `block_key`, `order`, `is_active`, `image`, `images`, `video`; unique `(solution_id, block_key)`    |
| `solution_block_translations` | `block_id`, `lang`, `tag`, `title`, `description`, `content`, CTA, `items` JSONB                                   |

Status: `draft`, `published`, `archived`.

Block keys hiện có: `hero`, `feature-cards`, `intro`, `service-highlight-labo`, `process-timeline`, `capabilities-grid`, `capabilities-accordion`, `value-props`, `contact-cta`, `comprehensive-dev`, `odc-capabilities`.

`SolutionBlockItem`: `id?`, `type?`, `icon?`, `title?`, `description?`, `content?`, `link?`. Service tự sinh UUID cho item chưa có `id`.

## Quy Tắc API

- Admin `findOne` trả tất cả translations để CMS chỉnh sửa.
- Admin list chỉ filter translation khi có query `lang`.
- Public chỉ trả solution `published`, filter theo ngôn ngữ request và chỉ lấy block active.
- Slug unique theo site trên các record chưa soft-delete.
- Không xóa group đang chứa solution.

## Recovery 2026-06-22

Database `teracom` từng mất bảng `solution_translations`, nhưng bảng `migrations` vẫn ghi `CreateSolutionsTables1781601507862` và `CreateSolutionsModule1781850000000` đã chạy. Vì vậy chạy lại migration cũ không thể sửa lỗi.

Đã áp dụng `1782100000000-RestoreSolutionTranslations.ts` để tạo lại bảng. Migration dùng `CREATE TABLE IF NOT EXISTS`; `down()` là no-op để không xóa bảng trên môi trường vốn không bị drift.

Dữ liệu được phục hồi bằng:

```bash
npm run db:restore:solution-translations
```

Script idempotent, lookup theo `site_id = 1` và slug, chạy trong transaction rồi upsert `(solution_id, lang)`.

## Trạng Thái Dữ Liệu Sau Recovery

| Slug                          | Languages        | Nội dung đã phục hồi                                                    |
| ----------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `data-integration-management` | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL` do không có nguồn backup                     |
| `smart-operation-center`      | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL`                                              |
| `infrastructure-monitoring`   | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL`                                              |
| `process-management`          | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL`                                              |
| `advanced-data-analytics`     | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL`                                              |
| `reporting-security`          | `vi`, `en`, `ja` | Tên; mô tả/meta vẫn `NULL`                                              |
| `tong-the-ioc`                | `vi`             | Tên, short description, meta title, meta description đúng theo seed IOC |

Không tự dựng mô tả/meta cho 6 solution đầu nếu chưa có nội dung được product/content owner xác nhận. `tong-the-ioc` chỉ có tiếng Việt theo nguồn seed hiện tại; thiếu `en/ja` không phải dữ liệu đã xác định là bị mất.

## Seed Liên Quan

- `npm run db:seed:solution-ioc`: seed solution IOC và blocks tiếng Việt.
- `npm run db:restore:solution-translations`: phục hồi 19 translation records nêu trên.
- Trước khi chạy lại seed IOC, kiểm tra group slug trong database vì script đang lookup group `comprehensive-ioc`; database được audit ngày 2026-06-22 có group id 1 slug `giai-phap-kho-du-lieu-lon`.
