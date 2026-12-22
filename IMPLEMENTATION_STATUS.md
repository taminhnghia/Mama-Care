# Implementation Status & Production Checklist — V1.0.0

## Đã hoàn thành trong bản Preview
- Design System đúng nhận diện thương hiệu (Sage Green `#426D58`, Warm Cream `#F1E8DF`, Soft Terracotta `#C59C83`, Background `#FFFCF7`), font `Be Vietnam Pro`, Light/Dark Mode.
- Đầy đủ điều hướng & route theo sitemap (Public, Shop, Collections, Gift Studio, Cart, Checkout, Order Tracking, Mama Journey, 15 Smart Tools, Academy, Community, Mama AI Assistant, Rewards, Affiliate, B2B, Account, Admin Portal, Legal).
- Backend Express: kiểm tra giá/voucher/tồn kho/hạn sử dụng, khóa chống trùng đơn Idempotency, Gemini AI RAG có quy tắc an toàn y khoa, HMAC Bearer auth, trang thiết lập mật khẩu Admin lần đầu, Audit Logs.
- CEO Business Cockpit & kịch bản kế hoạch 6 tháng đúng số liệu đề bài (gắn nhãn `PLAN_ASSUMPTION`).
- PWA manifest, PNG icons hợp lệ, nút cài ứng dụng & thông báo ngoại tuyến.
- Lược đồ PostgreSQL `db/schema.sql` sẵn sàng migration.

## Pending Configuration (Trước khi lên Production)
- [ ] Kết nối cơ sở dữ liệu PostgreSQL / Supabase chính thức thay cho bộ nhớ Demo.
- [ ] Cấu hình `SESSION_SECRET`, `ADMIN_PASSCODE`, và các biến tích hợp NEXO ERP / VinaOffice / Socivi / n8n trong `Settings > Secrets`.
- [ ] Import Master Data sản phẩm chính thức (hình ảnh, thành phần, công bố, giá bán, tồn kho, lô HSD).
- [ ] Kết nối cổng thanh toán VietQR / ngân hàng thật và đơn vị vận chuyển.
- [ ] Phê duyệt nội dung y khoa & rà soát pháp lý thương mại điện tử, bảo vệ dữ liệu cá nhân, quảng cáo thực phẩm tại Việt Nam.
