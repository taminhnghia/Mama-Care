# Mama Care 360 V1.0

**Đồng hành cùng mẹ. Vun đắp tương lai.** — *Care for Every Moment.*

Nền tảng thương mại điện tử kết hợp hành trình làm mẹ, 15 tiện ích thông minh, Mama Academy, cộng đồng có kiểm duyệt, trợ lý AI (RAG trên nguồn được duyệt), cổng Affiliate, cổng B2B và Admin Portal cho **Quốc Hưng – Mama Care**.

## Stack triển khai hiện tại
- React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (chủ đề Sáng/Tối, màu phẳng theo nhận diện Sage Green `#426D58`, Warm Cream `#F1E8DF`, Soft Terracotta `#C59C83`, Background `#FFFCF7`).
- Backend Express (`server.ts`) cung cấp API xác thực, kiểm tra giá/voucher/tồn kho/hạn sử dụng, khóa chống trùng đơn (Idempotency), trợ lý Gemini AI phía máy chủ (`@google/genai` Interactions API), và adapter trạng thái tích hợp.
- PWA đầy đủ (`vite-plugin-pwa`, Web App Manifest, PNG icons 192/512/maskable/apple-touch-icon, nút cài ứng dụng & thông báo ngoại tuyến).
- Lược đồ PostgreSQL / Supabase đầy đủ tại `db/schema.sql`.

## Chế độ hoạt động
- **Demo Mode (mặc định)**: Dữ liệu sản phẩm, tồn kho, giá bán và kế hoạch 6 tháng được gắn nhãn minh họa rõ ràng (`Demo` / `PLAN_ASSUMPTION`). Không thu tiền thật, không gửi thông báo thật, không đồng bộ ERP thật.
- Xem `.env.example` để biết các biến môi trường cần cấu hình phía máy chủ trước khi chuyển sang Staging/Production.
