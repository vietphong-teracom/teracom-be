# Database & Migration

## Thông tin kết nối

| Thuộc tính | Giá trị |
|---|---|
| Host | `125.212.225.148` |
| Port | `5342` |
| Database | `greentalk_claudebuild` |
| Username | `greentalk` |

> DB server dùng chung với hệ thống khác (có sẵn nhiều bảng legacy).
> Các bảng của GreenTalk (`users`, `chats`, `chat_members`, `messages`) được tạo qua migration.

## Bảng của GreenTalk

| Bảng | Entity | Mô tả |
|---|---|---|
| `users` | `User` | Tài khoản người dùng |
| `chats` | `Chat` | Phòng chat (direct / group) |
| `chat_members` | `ChatMember` | Thành viên trong phòng chat |
| `messages` | `Message` | Tin nhắn |

## Lệnh Migration

```bash
# Tạo migration mới (tên dạng PascalCase)
npm run db:generate <TênMigration>

# Chạy tất cả migration chưa chạy
npm run db:migrate

# Rollback migration gần nhất
npm run db:revert

# Xem trạng thái các migration
npm run db:show
```

## Quy tắc bắt buộc

- **Không bao giờ** dùng `synchronize: true` trong production / staging
- **Không sửa tay** file migration đã chạy trên môi trường thật
- Tên migration dùng **PascalCase**: `CreateUsersTable`, `AddAvatarToUsers`
- File migration tự động đặt trong `src/migrations/<timestamp>-<TênMigration>.ts`
- Luôn kiểm tra nội dung migration trước khi chạy `db:migrate`
- Khi rollback, chạy `db:revert` — không xoá file migration thủ công
