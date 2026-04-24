# Module `products` — Thiết kế kỹ thuật

> Tài liệu này mô tả thiết kế đầy đủ cho module `products` — hỗ trợ trang chi tiết sản phẩm
> với nội dung động theo từng section, đa ngôn ngữ (vi/en/ja), đa site.

---

## 1. Mục tiêu

- Mỗi sản phẩm (VD: AI Box, Camera AI, ...) có **trang chi tiết riêng** với nhiều section.
- Mỗi section có **tag + heading + subheading + body + items[]** — CMS quản lý được toàn bộ.
- Tất cả text là **i18n** (`vi` mặc định, `en`, `ja`).
- Hỗ trợ **multi-site**: mỗi site có bộ sản phẩm riêng.
- Public API trả đủ dữ liệu để FE render không cần hardcode.

---

## 2. Cấu trúc trang (dựa theo mockup AI Box)

| Section key | Vị trí | Nội dung chính |
|---|---|---|
| `hero` | Đầu trang — full width | tag, heading lớn, mô tả, CTA button, background image |
| `intro` | Giới thiệu sản phẩm | tag, heading, body text; bên trái là ảnh collage (lưu qua `product_sections.images[]`); stats row bên dưới qua items `type='stat'` |
| `challenges` | Thách thức doanh nghiệp | tag, heading, subheading, items dạng **card** (icon + title + description) |
| `solution` | Giải pháp | tag, heading, `panel_heading`; bên trái: items dạng **bullet**; bên phải: ảnh (lưu qua `product_sections.images[]`) + card tiện ích qua items `type='link'` nhóm bằng `group_key` |
| `value` | Giá trị mang lại | tag, heading, subheading, items dạng **numbered**, image đơn bên phải |

> Section key là định danh ngữ nghĩa — FE dùng `key` để quyết định render component nào.
> Admin có thể thêm section tùy chỉnh với key bất kỳ.

---

## 3. Database Schema

### 3.1 Bảng `products`

```sql
CREATE TABLE products (
  id          SERIAL PRIMARY KEY,
  site_id     INTEGER NOT NULL REFERENCES sites(id),
  slug        VARCHAR(255) NOT NULL,
  thumbnail   VARCHAR(500),
  status      VARCHAR(20) NOT NULL DEFAULT 'draft',  -- draft | published | archived
  "order"     INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT now(),
  updated_at  TIMESTAMP DEFAULT now(),
  deleted_at  TIMESTAMP,
  created_by  INTEGER,
  updated_by  INTEGER,
  UNIQUE (site_id, slug)
);
```

### 3.2 Bảng `product_translations`

Lưu tên sản phẩm và thông tin SEO theo ngôn ngữ.

```sql
CREATE TABLE product_translations (
  id                 SERIAL PRIMARY KEY,
  product_id         INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  lang               VARCHAR(5) NOT NULL,           -- vi | en | ja
  name               VARCHAR(255) NOT NULL,          -- "AI Box"
  meta_title         VARCHAR(70),
  meta_description   VARCHAR(160),
  UNIQUE (product_id, lang)
);
```

### 3.3 Bảng `product_sections`

Mỗi row là một section trong trang chi tiết.
- `image` → ảnh đơn, dùng cho `hero`, `value`.
- `images` → mảng URL JSONB, dùng cho `intro` (collage trái) và `solution` (gallery phải).

```sql
CREATE TABLE product_sections (
  id          SERIAL PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  key         VARCHAR(100) NOT NULL,   -- hero | intro | challenges | solution | value | ...
  "order"     INTEGER NOT NULL DEFAULT 0,
  image       VARCHAR(500),            -- ảnh đơn (hero, value)
  images      JSONB                    -- mảng URL ảnh (intro collage, solution gallery)
                                       -- VD: ["https://...", "https://..."]
);
```

### 3.4 Bảng `product_section_translations`

Nội dung text của section theo ngôn ngữ.

```sql
CREATE TABLE product_section_translations (
  id             SERIAL PRIMARY KEY,
  section_id     INTEGER NOT NULL REFERENCES product_sections(id) ON DELETE CASCADE,
  lang           VARCHAR(5) NOT NULL,
  tag            VARCHAR(100),        -- nhãn nhỏ phía trên heading, VD "Giới thiệu"
  heading        VARCHAR(255),        -- tiêu đề lớn
  subheading     VARCHAR(500),        -- mô tả ngắn bên dưới heading
  body           TEXT,                -- nội dung rich text (nếu có)
  cta_label      VARCHAR(100),        -- text CTA button (hero section)
  cta_url        VARCHAR(500),        -- URL CTA button
  panel_heading  VARCHAR(255),        -- tiêu đề utility card (solution: "Các tiện ích")
  UNIQUE (section_id, lang)
);
```

> `panel_heading` chỉ dùng ở `solution` section để đặt tên cho card "Các tiện ích".

### 3.5 Bảng `product_section_items`

Items trong từng section. `type` quyết định cách FE render.

```sql
CREATE TABLE product_section_items (
  id           SERIAL PRIMARY KEY,
  section_id   INTEGER NOT NULL REFERENCES product_sections(id) ON DELETE CASCADE,
  type         VARCHAR(20) NOT NULL DEFAULT 'bullet',
               -- bullet | stat | card | numbered | link
  "order"      INTEGER NOT NULL DEFAULT 0,
  icon         VARCHAR(500),    -- URL icon hoặc icon key (VD "shield", "cpu")
  stat_value   VARCHAR(50),     -- giá trị số, VD "30-50%" — dùng khi type = 'stat'
  stat_prefix  VARCHAR(20),     -- prefix ký tự, VD "↑" "↓" "⏱" — dùng khi type = 'stat'
  url          VARCHAR(500),    -- URL đích — dùng khi type = 'link' (không i18n)
  group_key    VARCHAR(100)     -- nhóm items link (VD "di-kem", "cho-phep")
                                -- dùng khi type = 'link' để phân nhóm trong utility card
);
```

> **`group_key`**: key kỹ thuật (kebab-case), KHÔNG phải label hiển thị.
> Items cùng `section_id` và cùng `group_key` được gom vào 1 nhóm trong utility card.
> Label hiển thị của nhóm lấy từ `product_section_item_translations.group_label`.

### 3.6 Bảng `product_section_item_translations`

Nội dung text của từng item theo ngôn ngữ.

```sql
CREATE TABLE product_section_item_translations (
  id           SERIAL PRIMARY KEY,
  item_id      INTEGER NOT NULL REFERENCES product_section_items(id) ON DELETE CASCADE,
  lang         VARCHAR(5) NOT NULL,
  heading      VARCHAR(255),    -- tiêu đề item (bullet, card, numbered, link)
  description  TEXT,            -- mô tả chi tiết (card, link)
  label        VARCHAR(100),    -- nhãn phụ — VD "Xử lý và phản hồi" trong stat
  group_label  VARCHAR(100),    -- tên hiển thị của nhóm trong utility card
                                -- VD vi="Bị tam" / en="Comes with"
  UNIQUE (item_id, lang)
);
```

---

## 4. Entity & Enum TypeScript

### 4.1 Enum (`product.enum.ts`)

```typescript
export enum ProductStatus {
  DRAFT     = 'draft',
  PUBLISHED = 'published',
  ARCHIVED  = 'archived',
}

export enum ProductSectionKey {
  HERO        = 'hero',
  INTRO       = 'intro',
  CHALLENGES  = 'challenges',
  SOLUTION    = 'solution',
  VALUE       = 'value',
}

export enum ProductSectionItemType {
  BULLET   = 'bullet',   // dòng bullet đơn giản — left side của solution
  STAT     = 'stat',     // prefix + số + label — stats row của intro
  CARD     = 'card',     // icon + title + description — challenges
  NUMBERED = 'numbered', // đánh số tự động — value section
  LINK     = 'link',     // heading + url, nhóm theo group_key — utility card của solution
}
```

### 4.2 Entities

```typescript
// product.entity.ts
@Entity('products')
export class Product extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id' })
  siteId: number;

  @Column({ name: 'slug', length: 255 })
  slug: string;

  @Column({ name: 'thumbnail', length: 500, nullable: true })
  thumbnail: string;

  @Column({ name: 'status', type: 'enum', enum: ProductStatus, default: ProductStatus.DRAFT })
  status: ProductStatus;

  @Column({ name: 'order', default: 0 })
  order: number;

  @OneToMany(() => ProductTranslation, (t) => t.product, { cascade: true })
  translations: ProductTranslation[];

  @OneToMany(() => ProductSection, (s) => s.product, { cascade: true })
  sections: ProductSection[];
}

@Entity('product_translations')
export class ProductTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ name: 'lang', length: 5 })
  lang: string;

  @Column({ name: 'name', length: 255 })
  name: string;

  @Column({ name: 'meta_title', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', length: 160, nullable: true })
  metaDescription: string;

  @ManyToOne(() => Product, (p) => p.translations)
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
```

```typescript
// product-section.entity.ts
@Entity('product_sections')
export class ProductSection {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ name: 'key', length: 100 })
  key: string;

  @Column({ name: 'order', default: 0 })
  order: number;

  @Column({ name: 'image', length: 500, nullable: true })
  image: string;

  @Column({ name: 'images', type: 'jsonb', nullable: true })
  images: string[];

  @ManyToOne(() => Product, (p) => p.sections)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @OneToMany(() => ProductSectionTranslation, (t) => t.section, { cascade: true })
  translations: ProductSectionTranslation[];

  @OneToMany(() => ProductSectionItem, (i) => i.section, { cascade: true })
  items: ProductSectionItem[];
}

@Entity('product_section_translations')
export class ProductSectionTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id' })
  sectionId: number;

  @Column({ name: 'lang', length: 5 })
  lang: string;

  @Column({ name: 'tag', length: 100, nullable: true })
  tag: string;

  @Column({ name: 'heading', length: 255, nullable: true })
  heading: string;

  @Column({ name: 'subheading', length: 500, nullable: true })
  subheading: string;

  @Column({ name: 'body', type: 'text', nullable: true })
  body: string;

  @Column({ name: 'cta_label', length: 100, nullable: true })
  ctaLabel: string;

  @Column({ name: 'cta_url', length: 500, nullable: true })
  ctaUrl: string;

  @Column({ name: 'panel_heading', length: 255, nullable: true })
  panelHeading: string;

  @ManyToOne(() => ProductSection, (s) => s.translations)
  @JoinColumn({ name: 'section_id' })
  section: ProductSection;
}

@Entity('product_section_items')
export class ProductSectionItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id' })
  sectionId: number;

  @Column({ name: 'type', type: 'enum', enum: ProductSectionItemType, default: ProductSectionItemType.BULLET })
  type: ProductSectionItemType;

  @Column({ name: 'order', default: 0 })
  order: number;

  @Column({ name: 'icon', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'stat_value', length: 50, nullable: true })
  statValue: string;

  @Column({ name: 'stat_prefix', length: 20, nullable: true })
  statPrefix: string;

  @Column({ name: 'url', length: 500, nullable: true })
  url: string;

  @Column({ name: 'group_key', length: 100, nullable: true })
  groupKey: string;

  @ManyToOne(() => ProductSection, (s) => s.items)
  @JoinColumn({ name: 'section_id' })
  section: ProductSection;

  @OneToMany(() => ProductSectionItemTranslation, (t) => t.item, { cascade: true })
  translations: ProductSectionItemTranslation[];
}

@Entity('product_section_item_translations')
export class ProductSectionItemTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'item_id' })
  itemId: number;

  @Column({ name: 'lang', length: 5 })
  lang: string;

  @Column({ name: 'heading', length: 255, nullable: true })
  heading: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'label', length: 100, nullable: true })
  label: string;

  @Column({ name: 'group_label', length: 100, nullable: true })
  groupLabel: string;

  @ManyToOne(() => ProductSectionItem, (i) => i.translations)
  @JoinColumn({ name: 'item_id' })
  item: ProductSectionItem;
}
```

---

## 5. API Endpoints

### 5.1 Public API

| Method | Path | Mô tả |
|---|---|---|
| `GET` | `/public/products` | Danh sách sản phẩm (rút gọn) + section metadata từ `page-sections` |
| `GET` | `/public/products/:slug` | Chi tiết sản phẩm đầy đủ (tất cả sections + items) |

### 5.2 Admin API (Bearer token)

| Method | Path | Mô tả |
|---|---|---|
| `GET` | `/products` | Danh sách sản phẩm (phân trang) |
| `POST` | `/products` | Tạo sản phẩm mới |
| `GET` | `/products/:id` | Chi tiết sản phẩm |
| `PATCH` | `/products/:id` | Cập nhật sản phẩm |
| `DELETE` | `/products/:id` | Xóa sản phẩm (soft delete) |
| `POST` | `/products/:id/sections` | Thêm section vào sản phẩm |
| `PATCH` | `/products/:id/sections/:sectionId` | Cập nhật section |
| `DELETE` | `/products/:id/sections/:sectionId` | Xóa section |
| `POST` | `/products/:id/sections/:sectionId/items` | Thêm item vào section |
| `PATCH` | `/products/:id/sections/:sectionId/items/:itemId` | Cập nhật item |
| `DELETE` | `/products/:id/sections/:sectionId/items/:itemId` | Xóa item |

---

## 6. Response Shape

### `GET /public/products` — Danh sách

```json
{
  "success": true,
  "message": "Thành công",
  "data": [
    {
      "id": 1,
      "slug": "ai-box",
      "thumbnail": "https://cdn.teracom.vn/products/ai-box.png",
      "name": "AI Box",
      "metaTitle": "AI Box — Computer Vision Edge AI",
      "status": "published"
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "section": {
    "tag": "Sản phẩm",
    "heading": "Giải pháp công nghệ",
    "subheading": "Các sản phẩm AI tiên tiến",
    "image": "https://cdn.teracom.vn/sections/products-bg.png"
  }
}
```

### `GET /public/products/:slug` — Chi tiết

```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    "id": 1,
    "slug": "ai-box",
    "thumbnail": "https://cdn.teracom.vn/products/ai-box.png",
    "name": "AI Box",
    "sections": [
      {
        "key": "hero",
        "order": 1,
        "image": "https://cdn.teracom.vn/products/ai-box-hero.png",
        "images": null,
        "tag": "AI Box",
        "heading": "Computer Vision",
        "subheading": null,
        "body": "Biến đổi dữ liệu video thành lợi thế cạnh tranh với AI Box...",
        "ctaLabel": "Liên hệ với chúng tôi",
        "ctaUrl": "/contact",
        "panelHeading": null,
        "items": []
      },
      {
        "key": "intro",
        "order": 2,
        "image": null,
        "images": [
          "https://cdn.teracom.vn/intro/photo-1.jpg",
          "https://cdn.teracom.vn/intro/photo-2.jpg",
          "https://cdn.teracom.vn/intro/photo-3.jpg",
          "https://cdn.teracom.vn/intro/photo-4.jpg"
        ],
        "tag": "Giới thiệu",
        "heading": "Hiểu Biết Về AI Box",
        "subheading": null,
        "body": "Thiết bị Edge AI nhỏ gọn giúp phân tích video ngay tại camera...",
        "ctaLabel": null,
        "ctaUrl": null,
        "panelHeading": null,
        "items": [
          {
            "id": 5, "type": "bullet", "order": 1,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Không cần gửi toàn bộ dữ liệu lên cloud — nhanh hơn, bảo mật hơn",
            "description": null, "label": null, "groupLabel": null
          },
          {
            "id": 6, "type": "stat", "order": 2,
            "icon": null, "statValue": "1 Giây", "statPrefix": "↑",
            "url": null, "groupKey": null,
            "heading": null, "description": null,
            "label": "Xử lý và phản hồi", "groupLabel": null
          },
          {
            "id": 7, "type": "stat", "order": 3,
            "icon": null, "statValue": "30-50%", "statPrefix": "↓",
            "url": null, "groupKey": null,
            "heading": null, "description": null,
            "label": "Giảm mức độ chi phí", "groupLabel": null
          },
          {
            "id": 8, "type": "stat", "order": 4,
            "icon": null, "statValue": "1-3 ngày", "statPrefix": "⏱",
            "url": null, "groupKey": null,
            "heading": null, "description": null,
            "label": "Thời gian triển khai", "groupLabel": null
          }
        ]
      },
      {
        "key": "challenges",
        "order": 3,
        "image": null,
        "images": null,
        "tag": "Cung cấp",
        "heading": "Các Thách Thức Của Doanh Nghiệp",
        "subheading": "Việc triển khai AI thường tốn nhiều thời gian, chi phí cao...",
        "body": null,
        "ctaLabel": null,
        "ctaUrl": null,
        "panelHeading": null,
        "items": [
          {
            "id": 20, "type": "card", "order": 1,
            "icon": "https://cdn.teracom.vn/icons/barrier.svg",
            "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Rào cản AI",
            "description": "Gặp khó khăn trong việc khai thác các giải pháp AI...",
            "label": null, "groupLabel": null
          },
          {
            "id": 21, "type": "card", "order": 2,
            "icon": "https://cdn.teracom.vn/icons/data.svg",
            "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Khó khăn dữ liệu",
            "description": "Dữ liệu video quá lớn, khó xử lý",
            "label": null, "groupLabel": null
          }
        ]
      },
      {
        "key": "solution",
        "order": 4,
        "image": null,
        "images": [
          "https://cdn.teracom.vn/solution/photo-1.jpg",
          "https://cdn.teracom.vn/solution/photo-2.jpg"
        ],
        "tag": "Giải pháp",
        "heading": "Giải pháp của AI Box",
        "subheading": null,
        "body": null,
        "ctaLabel": null,
        "ctaUrl": null,
        "panelHeading": "Các tiện ích",
        "items": [
          {
            "id": 30, "type": "bullet", "order": 1,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Mang đến giải pháp toàn diện xử lý vấn đề",
            "description": null, "label": null, "groupLabel": null
          },
          {
            "id": 31, "type": "bullet", "order": 2,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Xử lý dữ liệu ngay tại nguồn (Edge AI) — giảm tải hệ thống",
            "description": null, "label": null, "groupLabel": null
          },
          {
            "id": 50, "type": "link", "order": 10,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": "/products/teracom-s",
            "groupKey": "di-kem",
            "heading": "TERACOM(S)",
            "description": "Giám sát & giảm sát",
            "label": null,
            "groupLabel": "Bị tam"
          },
          {
            "id": 51, "type": "link", "order": 11,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": "/products/teracom-t",
            "groupKey": "di-kem",
            "heading": "TERACOM(T)",
            "description": "Hay chính sách",
            "label": null,
            "groupLabel": "Bị tam"
          },
          {
            "id": 52, "type": "link", "order": 20,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null,
            "groupKey": "cho-phep",
            "heading": "Tạo kịch bản cảnh báo",
            "description": null,
            "label": null,
            "groupLabel": "Cho phép"
          },
          {
            "id": 53, "type": "link", "order": 21,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null,
            "groupKey": "cho-phep",
            "heading": "Tuỳ biến mô hình AI theo nhu cầu",
            "description": null,
            "label": null,
            "groupLabel": "Cho phép"
          }
        ]
      },
      {
        "key": "value",
        "order": 5,
        "image": "https://cdn.teracom.vn/products/ai-box-value.png",
        "images": null,
        "tag": "Dịch vụ",
        "heading": "Giá trị của AI Box",
        "subheading": "Từ dữ liệu đến giá trị – AI Box giúp doanh nghiệp tăng tốc vận hành...",
        "body": null,
        "ctaLabel": null,
        "ctaUrl": null,
        "panelHeading": null,
        "items": [
          {
            "id": 60, "type": "numbered", "order": 1,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Triển khai AI từ vài tháng → vài ngày",
            "description": null, "label": null, "groupLabel": null
          },
          {
            "id": 61, "type": "numbered", "order": 2,
            "icon": null, "statValue": null, "statPrefix": null,
            "url": null, "groupKey": null,
            "heading": "Tiết kiệm chi phí hạ tầng & nhân sự",
            "description": null, "label": null, "groupLabel": null
          }
        ]
      }
    ]
  }
}
```

> **Hướng dẫn FE xử lý `intro` section:**
> - `images[]` → render collage grid bên trái.
> - `body` → text bullets bên phải.
> - items `type='stat'` → stats row bên dưới right panel.
>
> **Hướng dẫn FE xử lý `solution` section:**
> - items `type='bullet'` → danh sách bullet bên trái.
> - `images[]` → gallery ảnh bên phải phía trên.
> - items `type='link'` → gom theo `groupKey`, dùng `groupLabel` làm tiêu đề nhóm,
>   render trong card tiêu đề = `panelHeading`.

---

## 7. File Structure

```
src/modules/products/
├── product.module.ts
├── product.entity.ts                  # Product, ProductTranslation
├── product-section.entity.ts          # ProductSection, ProductSectionTranslation
│                                      # ProductSectionItem, ProductSectionItemTranslation
├── product.dto.ts                     # Tất cả DTOs + ResponseDtos
├── product.service.ts                 # ProductService extends BaseService
├── product.controller.ts              # ProductController (admin)
│                                      # PublicProductController (/public/products)
├── product.enum.ts                    # ProductStatus, ProductSectionKey, ProductSectionItemType
└── product.interface.ts               # (optional) complex type definitions
```

---

## 8. DTO — Create / Update

### Tạo sản phẩm

```typescript
// POST /products
class CreateProductTranslationDto {
  lang: string;         // "vi" | "en" | "ja"
  name: string;         // "AI Box"
  metaTitle?: string;
  metaDescription?: string;
}

class CreateProductDto {
  slug: string;
  thumbnail?: string;
  status?: ProductStatus;
  order?: number;
  translations: CreateProductTranslationDto[];
}
```

### Tạo section

```typescript
// POST /products/:id/sections
class CreateSectionTranslationDto {
  lang: string;
  tag?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  panelHeading?: string;   // "Các tiện ích" — chỉ cần ở solution section
}

class CreateProductSectionDto {
  key: string;              // "hero" | "intro" | "challenges" | "solution" | "value"
  order?: number;
  image?: string;           // ảnh đơn (hero, value)
  images?: string[];        // danh sách ảnh JSONB (intro collage, solution gallery)
  translations: CreateSectionTranslationDto[];
}
```

### Tạo item

```typescript
// POST /products/:id/sections/:sectionId/items
class CreateItemTranslationDto {
  lang: string;
  heading?: string;
  description?: string;
  label?: string;          // nhãn phụ của stat
  groupLabel?: string;     // tên nhóm hiển thị trong utility card (link type)
}

class CreateProductSectionItemDto {
  type: ProductSectionItemType;   // bullet | stat | card | numbered | link
  order?: number;
  icon?: string;
  statValue?: string;      // khi type = 'stat'
  statPrefix?: string;     // khi type = 'stat'
  url?: string;            // khi type = 'link' (không i18n)
  groupKey?: string;       // khi type = 'link', VD "di-kem" | "cho-phep"
  translations: CreateItemTranslationDto[];
}
```

---

## 9. Quy tắc triển khai

1. **Public endpoint** `/public/products` phải kèm `section` từ `page-sections` với key = `products`.
2. **Public endpoint** `/public/products/:slug` load đầy đủ sections + items, eager load relations theo `order ASC`.
3. **Slug** phải unique theo `(site_id, slug)` — validate trước khi tạo/update.
4. **Status filter**: public endpoint chỉ trả `status = 'published'` và `deleted_at IS NULL`.
5. **Order**: sections và items đều sắp xếp theo `order ASC` khi query.
6. **`image` vs `images`**:
   - `image` (varchar) → section có 1 ảnh đơn: `hero`, `value`.
   - `images` (jsonb array) → section có nhiều ảnh: `intro` (collage trái), `solution` (gallery phải).
   - Không dùng cả hai cùng lúc trên cùng 1 section.
7. **Utility card** (`solution` section):
   - `panelHeading` → tiêu đề card (i18n).
   - Items `type='link'` cùng `groupKey` → một nhóm.
   - `groupLabel` → tên nhóm hiển thị (i18n).
8. **Migration**: `npm run db:generate AddProductSections` sau khi thêm entities.

---

## 10. Mapping: item type ↔ trường sử dụng

| Type | Trường item | Trường translation | Ví dụ hiển thị |
|---|---|---|---|
| `bullet` | — | `heading` | • Không cần gửi dữ liệu lên cloud |
| `stat` | `statPrefix`, `statValue` | `label` | ↓ 30-50% / Giảm chi phí |
| `card` | `icon` | `heading`, `description` | [icon] Rào cản AI / Mô tả... |
| `numbered` | — | `heading`, `description` (opt) | 1. Triển khai AI từ vài tháng → vài ngày |
| `link` | `url`, `groupKey` | `heading`, `description`, `groupLabel` | [TERACOM(S)] trong nhóm "Bị tam" |

---

## 11. Lệnh tạo migration

```bash
npm run db:generate AddProductSections
npm run db:migrate
```

Migration sẽ tự sinh từ entities: `products`, `product_translations`, `product_sections`,
`product_section_translations`, `product_section_items`, `product_section_item_translations`.
