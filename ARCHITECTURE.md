# Architecture — Mama Care 360 V1.0

## Layers
1. **Presentation Layer** (`src/pages/*`, `src/components/*`): Responsive React + Tailwind v4 SPA với mobile bottom navigation và Admin Portal riêng biệt.
2. **Application Layer** (`src/context/AppContext.tsx`): Điều hướng History API, quản lý giỏ hàng, chế độ sáng/tối, đa ngôn ngữ VI/EN, cô lập bộ nhớ cho dữ liệu hành trình cá nhân và token đăng nhập.
3. **Domain Layer** (`src/types/domain.ts`, `src/lib/format.ts`): Định nghĩa dữ liệu đa tenant/company/brand, quy tắc Naegele ước tính ngày dự sinh và định dạng tiền tệ VND.
4. **Integration & API Layer** (`server.ts`): Express API routes với HMAC Bearer session, rate-limiting, validation bằng `zod`, server-side Gemini AI RAG (`/api/ai/chat`), kiểm tra giá/tồn kho/FEFO/idempotency cho đơn hàng, và Export Package adapters cho NEXO ERP, VinaOffice AI, Socivi, n8n.
5. **Data Layer** (`db/schema.sql`): Thiết kế 54 bảng PostgreSQL/Supabase tương thích phân cấp `Platform → Tenant → Group → Company → Brand → Branch → Warehouse`.

## Ghi chú chuyển đổi sang Next.js App Router
Môi trường preview hiện dùng Vite + Express (`server.ts`) để đảm bảo build và xem trước tức thì. Khi triển khai lên Next.js App Router:
- Di chuyển `src/pages/*` thành `app/**/page.tsx`.
- Di chuyển các endpoint `/api/*` trong `server.ts` sang `app/api/**/route.ts`.
- Áp dụng `db/schema.sql` lên PostgreSQL / Supabase kèm Row Level Security theo `tenant_id`.
