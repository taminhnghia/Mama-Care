# Ecosystem Integrations — Status & Adapters

Hệ thống không giả định endpoint, token hoặc schema chưa được xác nhận từ các kho mã nguồn bên ngoài.

| Hệ thống | Vai trò | Trạng thái hiện tại | Ghi chú |
| --- | --- | --- | --- |
| **NEXO ERP** (`https://nexoerp.asia/`) | Nguồn chuẩn Sản phẩm, Tồn kho/FEFO, Khách hàng, Đơn hàng đồng bộ, Công nợ | `Not Connected` | Đã có biến môi trường `NEXO_ERP_BASE_URL`, `NEXO_ERP_API_KEY`, `NEXO_WEBHOOK_SECRET` và endpoint xuất Export Package. |
| **VinaOffice AI** (`https://vinaoffice.asia/`) | VinaDoc, VinaSheet, VinaSlide, AI OCR (tích hợp trong NEXO) | `Not Connected` | Không xây lại bộ văn phòng độc lập. |
| **Socivi** (`https://socivi.vercel.app/`) | Quản lý truyền thông đa kênh & lịch nội dung | `Not Connected` | Hỗ trợ xuất Export Package JSON cho nội dung đã duyệt. |
| **n8n** | Tự động hóa kết nối bên ngoài | `Pending Configuration` | Chỉ dùng khi NEXO/Socivi chưa hỗ trợ sẵn. |
| **Payment / VietQR** | Thanh toán trực tuyến | `Demo Mode` | Không tự xác nhận thanh toán khi chưa có phản hồi từ ngân hàng. |
| **Gemini AI** | Trợ lý RAG phía máy chủ | `Server-side Ready` | Dùng `@google/genai` Interactions API (`gemini-helium`, `store: false`). |
