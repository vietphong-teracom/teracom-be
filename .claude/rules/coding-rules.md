# Coding Rules (Teracom Standard)

## Module

- Mỗi feature nằm trong `src/modules/<feature>/` (kebab-case, số nhiều)
- Controller chỉ nhận request → gọi service → trả response. **Không có business logic.**
- Import Repository từ module khác phải đi qua service được export, không inject trực tiếp.
- Export service nếu module khác cần dùng.

## Entity

```typescript
@Entity('table_name')           // snake_case, số nhiều
export class FeatureName extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'column_name', type: '...', nullable: false })
  camelCaseProperty: string;

  @ManyToOne(() => OtherEntity)
  @JoinColumn({ name: 'foreign_key_id' })
  relation: OtherEntity;
}
```

- Luôn `extends BaseEntity`
- Tên bảng DB: `snake_case`, số nhiều
- Tên cột DB: `snake_case`; property TypeScript: `camelCase`
- Trường JSONB phức tạp → dùng interface riêng trong `*.interface.ts`

## DTO

```typescript
// 1 file chứa TẤT CẢ DTO của module
export class FeatureCreateDto { ... }
export class FeatureUpdateDto extends PartialType(FeatureCreateDto) { ... }
export class FeatureResponseDto { ... }
export class FeatureFilterDto extends PaginationDto { ... }
```

- Mọi field có `@ApiProperty` để hiển thị trên Swagger
- Dùng `class-validator` decorators (`@IsString`, `@IsNotEmpty`, ...)
- Dùng `@Type(() => Number)` khi nhận số từ query string

## Service

```typescript
@Injectable()
export class FeatureService extends BaseService {
  constructor(
    @InjectRepository(Feature)
    private readonly repo: Repository<Feature>,
    private readonly transactionService: TransactionService,
  ) {
    super();
  }

  async findAll(filter: FeatureFilterDto): Promise<PaginationResponseDto<Feature>> {
    const [data, total] = await this.repo.findAndCount({ ... });
    return this.paginate(data, total, filter.page, filter.limit);
  }
}
```

- Extends `BaseService`, dùng `this.paginate()` cho danh sách phân trang
- Throw `NotFoundException`, `BadRequestException` từ `@nestjs/common`
- Dùng `transMessage(lang, 'DOMAIN.KEY')` cho message lỗi
- **`orderBy()` phải dùng camelCase** khi query có `leftJoinAndSelect` + `take()`/`skip()`. Dùng snake_case → TypeORM pagination subquery fail với 500. Xem chi tiết trong `CLAUDE.md#typeorm-gotchas`.
- **Admin `findAll` join translations phải có điều kiện theo lang**: nếu `filter.lang` có giá trị → filter; nếu không → join không filter để trả đủ tất cả ngôn ngữ.

```typescript
// ✅ ĐÚNG — admin findAll: trả đủ tất cả khi không gửi ?lang=
async findAll(filter: FilterDto, siteId: number) {
  const lang = filter.lang; // undefined nếu FE không gửi ?lang=
  qb.leftJoinAndSelect('x.translations', 't',
    lang ? 't.lang = :lang' : undefined,
    lang ? { lang } : undefined,
  );
}
```

## Quy tắc bắt buộc: Truyền `lang` qua service (i18n)

**Vấn đề thường gặp**: Controller nhận `lang` từ `@Language()` (đọc `Accept-Language` header) nhưng không truyền vào service. Service tự đọc `filter.lang ?? 'vi'` → bỏ qua header hoàn toàn → đa ngôn ngữ không hoạt động.

**Quy tắc**:

```typescript
// ❌ SAI — lang từ header bị bỏ qua
// controller
this.service.findPublicList(filter, siteId)   // thiếu lang

// service
async findPublicList(filter: FilterDto, siteId: number) {
  const lang = filter.lang ?? 'vi';           // không bao giờ thấy header
}

// ✅ ĐÚNG — controller truyền lang xuống service
// controller
this.service.findPublicList(filter, lang, siteId)  // lang từ @Language()

// service
async findPublicList(filter: FilterDto, lang: string, siteId: number) {
  lang = filter.lang ?? lang;  // query param ?lang= được ưu tiên, fallback về header
}
```

**Áp dụng nhất quán**:
- **Mọi public service method** có join translation phải nhận `lang: string` là param tường minh — kể cả wrapper method không trực tiếp join (vd: `findPublishedListMapped` gọi `findPublishedList` → cả hai đều phải có `lang`)
- **Mọi controller** khi gọi public service method phải truyền `lang` từ `@Language()`
- `filter.lang` (query param `?lang=`) vẫn được phép override header — dùng `lang = filter.lang ?? lang` **ngay dòng đầu tiên** của method, trước khi dùng `lang` ở bất kỳ đâu
- **Không dùng** `@Query('lang')` dưới bất kỳ hình thức nào — phải dùng `@Language()` để đọc header; nếu muốn hỗ trợ query param override thì đặt `lang` vào filter DTO
- **Sau khi merge `lang = filter.lang ?? lang`, dùng `lang` cho TẤT CẢ join conditions** — không tạo thêm biến trung gian như `filterLang = filter.lang` rồi dùng conditional `filterLang ? ...`

**Pattern đúng — public service với filter DTO có `lang`:**

```typescript
// ✅ ĐÚNG — merge ngay dòng đầu, dùng lang cho tất cả joins
async findPublicList(filter: PublicFilterDto, lang: string, siteId: number) {
  lang = filter.lang ?? lang;                          // merge TRƯỚC
  qb.leftJoinAndSelect('x.translations', 't', 't.lang = :lang', { lang })  // dùng lang đã merge
    .leftJoinAndSelect('x.category.translations', 'ct', 'ct.lang = :lang', { lang });
}

// ❌ SAI — biến filterLang tách riêng khiến join không filter khi chỉ gửi Accept-Language
async findPublicList(filter: PublicFilterDto, lang: string, siteId: number) {
  const filterLang = filter.lang;                      // chỉ có query param, không có header
  lang = filter.lang ?? lang;
  qb.leftJoinAndSelect('x.translations', 't',
    filterLang ? 't.lang = :lang' : undefined,         // bỏ qua header khi FE không gửi ?lang=
    filterLang ? { lang } : undefined,
  );
}
```

**Pattern đúng — wrapper method phải truyền `lang`:**

```typescript
// ✅ ĐÚNG — cả wrapper lẫn leaf đều có lang
async findPublishedListMapped(filter: PublicFilterDto, lang: string, siteId: number) {
  const raw = await this.findPublishedList(filter, lang, siteId);  // truyền lang
  return { ...raw, data: raw.data.map(this.mapItem) };
}

// ❌ SAI — wrapper không nhận lang, leaf không thể dùng header
async findPublishedListMapped(filter: PublicFilterDto, siteId: number) {
  const raw = await this.findPublishedList(filter, siteId);  // mất lang
}
```

## Controller

```typescript
@Controller('feature-name')   // kebab-case, số nhiều
@ApiTags('Feature Name')
@ApiBearerAuth()
export class FeatureController {
  constructor(private readonly service: FeatureService) {}

  @Get()
  @RequirePermission('feature-name:read')   // BẮT BUỘC cho admin endpoints
  @ApiOperation({ summary: 'Danh sách ...' })
  @ApiOkResponse({ type: PaginateOf(FeatureResponseDto) })
  findAll(@Query() filter: FeatureFilterDto, @Language() lang: string, @CurrentSite() siteId: number) {
    // ...
  }

  @Post()
  @RequirePermission('feature-name:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo mới ...' })
  @ApiCreatedResponse({ type: SuccessOf(FeatureResponseDto) })
  create(@Body() body: FeatureCreateDto, @Language() lang: string) {
    return this.service.create(body, lang);
  }

  @Get(':id')
  @RequirePermission('feature-name:read')
  @ApiOperation({ summary: 'Chi tiết ...' })
  @ApiOkResponse({ type: SuccessOf(FeatureResponseDto) })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return this.service.findOne(id, lang, siteId);
  }

  @Delete(':id')
  @RequirePermission('feature-name:delete')
  @ApiOperation({ summary: 'Xóa ...' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  remove(@Param('id', ParseIntPipe) id: number, @Language() lang: string, @CurrentSite() siteId: number) {
    // ...
  }
}
```

- Import `SuccessOf`, `PaginateOf` từ `../../base/swagger.helper`
- Import `ApiOkResponse`, `ApiCreatedResponse` từ `@nestjs/swagger`
- Mọi endpoint **bắt buộc** có `@ApiOkResponse` hoặc `@ApiCreatedResponse`
- Mỗi module DTO file phải có `FeatureResponseDto` với đầy đủ `@ApiProperty`

## Module file

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([MainEntity]),
    OtherFeatureModule,
  ],
  controllers: [FeatureController],
  providers: [FeatureService],
  exports: [FeatureService],
})
export class FeatureModule {}
```

## Pattern: Public endpoint kèm section metadata

Mọi public list/detail endpoint cần trả thêm `section` (tag, heading, image) từ `page-sections`:

```typescript
// module.ts — import PageSectionsModule
imports: [TypeOrmModule.forFeature([...]), PageSectionsModule],

// controller.ts — inject PageSectionsService
constructor(
  private readonly service: FeatureService,
  private readonly pageSectionsService: PageSectionsService,
) {}

@Get()
@Public()
async findAll(@Query() filter, @Language() lang: string, @CurrentSite() siteId: number) {
  const [pagination, section] = await Promise.all([
    this.service.findPublicList(filter, lang, siteId),   // ← LUÔN truyền lang
    this.pageSectionsService.findPublicByKeyOrNull('feature-key', lang, siteId),
  ]);
  return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
}

// service.ts — LUÔN nhận lang làm param tường minh
async findPublicList(filter: PublicFilterDto, lang: string, siteId: number) {
  lang = filter.lang ?? lang;  // query param override header
  // ...join translations với lang
}
```

- `section` là `null` nếu chưa có data — FE tự xử lý
- `image` trong section không phụ thuộc ngôn ngữ, lưu ở bảng cha
- Section key trong `page-sections` (home-sections): `partners`, `certifications`, `leadership`, `contact`, `products`
- Module `services` **không** dùng section metadata — `GET /public/services` trả list đơn giản, không có `section` field

## Pattern: Public flat response (articles)

Module `articles` dùng pattern riêng — public endpoint **không** trả entity thô với `translations[]`, thay vào đó flatten sang DTO phẳng. Section metadata tách hoàn toàn ra module `article-sections`.

```typescript
// service.ts — private mapper
private mapPublicArticle(article: Article): PublicArticleItemDto {
  const t = article.translations?.[0]; // đã filter đúng lang qua query
  return {
    id: article.id,
    slug: t?.slug ?? null,
    title: t?.title ?? null,
    // ... các trường i18n flatten
    categories: article.categories.map(c => ({ id: c.id, slug: c.translations?.[0]?.slug, name: c.translations?.[0]?.name })),
    tags: article.tags.map(tag => ({ id: tag.id, slug: tag.slug, name: null })),
  };
}

// public methods trả mapped data
async findPublishedListMapped(filter, siteId): Promise<PaginationResponseDto<PublicArticleItemDto>>
async findPublishedOneMapped(id, lang, siteId): Promise<PublicArticleDetailDto>   // kèm blocks[]
async findPublishedBySlugMapped(slug, lang, siteId): Promise<PublicArticleDetailDto>
```

**FE gọi trang Articles:**
```
GET /public/article-sections                         → tất cả section metadata (banner, featured, news, blog)
GET /public/article-sections/articles-banner         → section hero
GET /public/articles?isFeatured=true&limit=3         → featured articles
GET /public/articles?categorySlug=news               → tin tức
GET /public/articles?categorySlug=blog               → Life at TERACOM
```

**Lưu ý:** `PublicArticleItemDto` và `PublicArticleDetailDto` nằm trong `article.dto.ts`. Không expose `deletedAt`, `createdBy`, `updatedBy` ra public endpoint.

## Pattern: JSONB items với UUID — dùng chung cho products và services

Cả `products` và `services` đều dùng cùng mô hình: items lưu trong JSONB trên translation, BE tự sinh UUID.

```
products → product_sections                    services → service_blocks
                ↓                                               ↓
   product_section_translations              service_block_translations
   (cột `items` JSONB GenericItem[])         (cột `items` JSONB ServiceBlockItem[])
```

**Interface chung** (tất cả field optional):
```typescript
interface GenericItem / ServiceBlockItem {
  id?: string;          // UUID — BE sinh qua assignItemIds(), FE giữ lại khi update
  type?: string;        // gợi ý render: 'card' | 'stat' | 'bullet' | 'numbered' | ...
  icon?: string;
  title?: string;
  description?: string;
  content?: string;     // HTML string — dùng khi cần rich text trong item
}
```

**Translation fields** (giống nhau trên cả 2 module):
```typescript
{ tag?, title?, description?, content?,  // content = HTML string
  ctaLabel?, ctaUrl?, items: GenericItem[] }
```

**Parent entity fields** (giống nhau):
```typescript
{ isActive: boolean, image?, images?: string[], video? }
```

**`assignItemIds()` helper** — có mặt ở cả `ProductService` và `ServicesService`:
- Khi FE gửi `id` hợp lệ (đã tồn tại trong existing) → giữ nguyên UUID
- Còn lại → sinh UUID mới bằng `randomUUID()` từ Node.js `crypto`

**Public endpoint** — filter `isActive = true` khi join:
```typescript
// products
.leftJoinAndSelect('p.sections', 's', 's.isActive = true')
// services
.leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
```

**Section/Block keys cố định** — FE hardcode cách render theo key, không phụ thuộc `type`:

| Module | Keys |
|---|---|
| `products` | `hero`, `intro`, `challenges`, `solution`, `value` |
| `services` | `hero`, `overview`, `features`, `process`, `why-us`, `technologies` |

**Block `overview` (services)** — dùng `content` (HTML) thay vì `items` để chứa mô tả dài.

## Cron Service

```typescript
@Injectable()
export class FeatureCronService {
  private readonly logger = new Logger(FeatureCronService.name);

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleJob(): Promise<void> {
    const lockKey = `cron_lock:<job>:${today}`;
    const locked = await this.redis.set(lockKey, '1', 'EX', 300, 'NX');
    if (!locked) return; // Đã có instance khác chạy
    // ...logic
  }
}
```

## WebSocket Gateway

```typescript
@WebSocketGateway({ cors: { origin: '*' }, namespace: 'feature' })
export class FeatureGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets: Map<number, Set<string>> = new Map();
}
```

## Global registrations

| Cơ chế | Nơi đăng ký |
|---|---|
| `AnyExceptionFilter` | `APP_FILTER` provider trong AppModule |
| `JwtAuthGuard` | `APP_GUARD` provider trong AppModule |
| `LoggingInterceptor` | `app.useGlobalInterceptors()` trong main.ts |
| `ValidationPipe` | `app.useGlobalPipes()` trong main.ts |
