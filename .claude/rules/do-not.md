# Những điều KHÔNG làm

## Code

- **Không để business logic trong controller** — controller chỉ nhận request, gọi service, trả response
- **Không inject `Repository` trực tiếp từ module khác** — phải dùng service được export
- **Không để entity tạo relation vòng tròn** — dùng `forwardRef()` khi thực sự cần
- **Không để nhiều entity của cùng 1 domain ở các module khác nhau**
- **Không filter `t.lang = :lang` trong `findOne` (admin detail)** — admin cần tất cả translations để edit đa ngôn ngữ; chỉ filter lang ở `findAll` (list) và public endpoints
- **Không để service public method tự đọc `filter.lang ?? 'vi'` mà không nhận `lang` param** — controller phải truyền `lang` từ `@Language()` xuống; service nhận `lang: string` tường minh rồi dùng `lang = filter.lang ?? lang`. Thiếu bước này → `Accept-Language` header bị bỏ qua hoàn toàn
- **Không dùng `@Query('lang')` dưới bất kỳ hình thức nào trong public controller** — dù có default value hay không (`@Query('lang') lang = 'vi'` hay `@Query('lang') langQuery: string | undefined`) đều sai. Phải dùng `@Language() lang: string` để đọc header; nếu muốn hỗ trợ thêm query param override thì đặt `lang` vào filter DTO (`@Query() filter: XxxFilterDto`) và merge trong service bằng `lang = filter.lang ?? lang`
- **Không dùng biến trung gian từ `filter.lang` để điều khiển điều kiện join** — sau khi đã merge `lang = filter.lang ?? lang`, phải dùng `lang` (giá trị đã merge) cho tất cả join conditions, không tạo lại `filterLang = filter.lang` rồi dùng `filterLang ? ... : undefined`. Làm vậy khiến join không filter khi FE gửi Accept-Language mà không có `?lang=`
- **Không để wrapper/intermediate method thiếu `lang` param** — mọi method trong chuỗi gọi (kể cả wrapper không trực tiếp join translation) đều phải nhận và truyền `lang` xuống. Ví dụ: nếu `findPublishedListMapped` gọi `findPublishedList`, cả hai đều phải có `lang: string` trong signature

## Database

- **Không dùng `synchronize: true`** sau khi có dữ liệu thật
- **Không sửa tay file migration** đã chạy trên môi trường thật
- **Không tạo migration thủ công** — luôn dùng `npm run db:generate`
- **Không xoá file migration** để "undo" — dùng `db:revert`

## Security / Config

- **Không commit file `.env`** vào git
- **Không hardcode secret** (JWT key, password, ...) trong source code
- **Không dùng `--no-verify`** khi commit trừ khi được chỉ định rõ ràng

## Response

- **Không trả response tuỳ tiện** từ controller — luôn dùng `buildSuccess()` / `buildPaginate()` từ `shared/response.helper.ts`
- **Không throw lỗi dạng string thuần** — dùng exception class từ `@nestjs/common`
- **Không bỏ qua `transMessage()`** cho message lỗi — message phải hỗ trợ i18n
