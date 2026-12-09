# CLAUDE.md — Đại Việt CRM/CDP, showroom Quận 4

File này là chỉ dẫn gốc cho Claude Code khi làm việc trong repo. Đọc hết trước khi viết code. Thiết kế giao diện nằm ở `DESIGN.md`; khi hai file mâu thuẫn về giao diện thì `DESIGN.md` thắng, về nghiệp vụ, dữ liệu, bảo mật thì file này thắng.

Bản demo tham chiếu (HTML tĩnh, dữ liệu mô phỏng) đặt tại `docs/reference/daiviet-crm-q4.html`. Dùng nó để hiểu bố cục và luồng, **không** sao chép code của nó vào sản phẩm.

---

## 1. Bối cảnh sản phẩm

- **Doanh nghiệp:** showroom Đại Việt Quận 4, TP.HCM, bán online và offline. Showroom Q4 là mô hình chuẩn để nhân ra các showroom khác, nên mọi bảng dữ liệu đều phải có `showroom_id` ngay từ đầu.
- **Sản phẩm:** ghế massage là trọng tâm hiện tại, kèm máy lọc nước, lõi lọc, vật tư và quà tặng.
- **Khách hàng:** CRM phục vụ **mọi khách của showroom**: khách trong nước mua cho mình hoặc làm quà, khách đến showroom, khách online, và người Việt ở nước ngoài (hiện đông nhất là Hàn Quốc) mua tặng người thân ở Việt Nam. **Không thiết kế riêng cho một thị trường.** Thị trường là một thuộc tính của khách (`country_of_residence`, nhân viên xác nhận khi gọi, ví dụ gắn cờ Hàn Quốc); mọi xử lý theo thị trường (khung giờ gọi, giờ địa phương, kênh liên lạc được phép) đọc từ cấu hình thị trường ở mục 7, không viết cứng cho Hàn Quốc.
- **Hệ quả nghiệp vụ quan trọng nhất:** một giao dịch **có thể** có hai người khác nhau: người đặt và trả tiền, và người nhận, người dùng (có thể ở tỉnh khác, nước khác, chưa có số). Mua cho chính mình là trường hợp người nhận trùng người đặt. Mô hình dữ liệu phải tách hai vai trò này ngay từ tháng 1.
- **Mô hình bán:** chạy quảng cáo thu lead → telesale gọi chốt; lead cũ được làm nóng lại rồi telesale gọi lại; khách đã mua được chăm sóc hậu bán, nhắc thay vật tư, mời mua thêm và giới thiệu.
- **Hiện trạng:** trước đây showroom làm thủ công hoàn toàn. Đây là bản thí điểm chuẩn hóa công nghệ đầu tiên, nên danh mục, quy trình và ca làm việc đều đang được định nghĩa cùng lúc với phần mềm. Mọi thứ có thể thay đổi phải nằm trong Cài đặt, không viết cứng trong code.
- **Tên miền:** `daivietshowroomq4` (đuôi tên miền chưa chốt, xem mục 16).
- **Người dùng hệ thống trong tháng 1:**
  - **Chủ hệ thống (Owner):** quản lý showroom, toàn quyền, là người duy nhất bật tắt quyền của người khác.
  - **Sale admin:** điều phối lead, giám sát telesale, quản lý danh mục.
  - **Telesale:** gọi và chăm sóc lead được giao.
  - Các vai trò khác (tiếp khách showroom, marketing, editor, KOC và sàn, admin kênh) sẽ thêm sau. Hệ thống phân quyền phải cho phép tạo vai trò mới mà không sửa code.
- **Ngôn ngữ giao diện:** tiếng Việt toàn bộ. Tên biến, bảng, hàm trong code dùng tiếng Anh.
- **Phạm vi khách:** khách là **khách của showroom** (`showroom_id`). Bảng `showrooms` có sẵn `organization_id` (có thể null) để sau này liên kết hồ sơ cùng một người giữa các showroom; giai đoạn 1 không làm liên kết này.

### 1.1 Mục đích: CDP và CRM phối hợp

Hai lớp cùng phục vụ một câu hỏi: **khách này là ai, đang ở đâu trong vòng đời, và việc đúng nhất cần làm tiếp theo là gì** để ra chuyển đổi, chăm sóc hậu bán và tái bán.

| Lớp | Trách nhiệm | Thành phần chính |
|---|---|---|
| **CDP** (hiểu khách) | Gom mọi định danh và mọi sự kiện của một khách, một hộ thành một hồ sơ thống nhất; tính giai đoạn vòng đời, tín hiệu, ngày quan trọng; giữ căn cứ đồng ý | `contacts`, `contact_identities`, `households`, `consents`, `events`, `important_dates`, `customer_lifecycle` (mục 4) |
| **CRM** (hành động) | Biến hiểu biết thành việc cụ thể cho đúng người, đúng lúc; ghi lại kết quả để CDP học tiếp | `leads`, `tasks`, `approvals`, báo giá, đơn, thanh toán, giao lắp, bảo hành (mục 4, 8) |
| **Hiệu suất** | Đo người làm việc theo kết quả và theo việc quan trọng, không theo số thao tác | Đội ngũ, chỉ tiêu, chỉ số (mục 9) |
| **AI** (từ tháng 2) | Đọc hồ sơ CDP, đề xuất việc tiếp theo, offer phù hợp, soạn nháp; người duyệt | Mục 10.7 |

**Vòng đời khách** (`lifecycle_stage`, tính từ `events`, không sửa tay):

```
Người lạ → Lead (đang tư vấn) → Khách mới (đã cọc, chờ giao) → Đang sử dụng (đã giao lắp, trong chăm sóc hậu bán)
        → Khách thân (mua lại, mua thêm trong hộ, giới thiệu người khác)
Nhánh: Ngủ đông (quá lâu không tương tác) · Có rủi ro (khiếu nại, bảo hành mở, đổi trả) · Ngừng liên hệ (rút đồng ý, yêu cầu xóa)
```

Mỗi giai đoạn có **việc chuẩn** do luật sinh ra trong `tasks` (mục 4, Việc cần làm): lead mới thì gọi trong SLA; khách mới thì xác nhận người nhận, lịch giao; đang sử dụng thì gọi hỏi thăm sau giao, nhắc thay lõi, nhắc bảo hành; khách thân thì nhắc dịp tặng, mời giới thiệu; ngủ đông thì làm nóng lại. Giai đoạn 1 luật viết bằng cấu hình; từ tháng 3 AI đề xuất thêm.

### 1.2 Tiêu chí thành công

Sản phẩm được coi là thành công khi đạt được sáu điều sau. Mọi tính năng phải phục vụ ít nhất một điều; tính năng không phục vụ điều nào thì không làm.

| Mục tiêu | Đo bằng (khai báo trong `lib/kpi/definitions.ts`) |
|---|---|
| **Hiểu rõ vòng đời khách** | Tỷ lệ khách có đủ định danh, thị trường, người nhận, đồng ý; tỷ lệ khách có giai đoạn vòng đời xác định; mọi tương tác nằm trên một dòng thời gian |
| **Chốt đơn** | Tỷ lệ gọi trong SLA; tỷ lệ lead → đặt cọc theo lô lead; thời gian từ lead đến cọc |
| **Chăm sóc toàn diện** | Tỷ lệ đơn được gọi hỏi thăm sau giao đúng hạn; tỷ lệ nhắc thay lõi được thực hiện; thời gian xử lý bảo hành; tỷ lệ việc hậu bán quá hạn |
| **Tái bán** | Tỷ lệ khách mua lại hoặc mua thêm trong hộ trong 12 tháng; số lead từ giới thiệu; doanh thu từ khách cũ |
| **Offer phù hợp** | Tỷ lệ báo giá được chấp nhận; mức giảm trung bình; tỷ lệ chính sách, combo được dùng; (từ tháng 3) tỷ lệ đề xuất AI được chấp nhận |
| **Đội ngũ tinh gọn, làm đúng việc quan trọng** | Doanh thu và đơn trên mỗi nhân sự; tỷ lệ việc ưu tiên cao hoàn thành đúng hạn; số thao tác tay thay được bằng luật hoặc AI; thời gian nhập liệu trên mỗi cuộc gọi |

---

## 2. Phạm vi tháng 1

> Từ bản này, **"tháng 1" được hiểu là giai đoạn 1, kéo dài 7 tuần**: 4 tuần đầu cho lead, cuộc gọi, Zalo, phân quyền như cũ; tuần 5 và 6 cho phần bán hàng ở mục 8; tuần 7 cho nhân sự và hiệu suất ở mục 9. Đại Việt không có API nên showroom cần quản lý hàng và đơn ngay trong CRM.

**Mục tiêu tháng 1:** telesale làm việc hoàn toàn trên CRM, bỏ hẳn bảng tính. Lead từ quảng cáo, Zalo và tổng đài tự chảy vào, được phân trong 5 phút, mọi cuộc gọi và tin nhắn nằm trên hồ sơ khách.

### Trong phạm vi

1. Đăng nhập, mời người dùng, phân quyền bật tắt theo vai trò và theo từng người (mục 5).
2. Thu lead từ: Form quảng cáo Facebook, Zalo OA, nhập tay nhanh (khách đến showroom, bình luận live, giới thiệu), nhập file CSV lead cũ.
3. Chuẩn hóa số điện thoại VN và quốc tế, chống trùng theo định danh (`contact_identities`).
4. Phân lead tự động theo luật (vòng tròn, khung gọi theo thị trường của khách), đồng hồ SLA 5 phút, cảnh báo quá hạn.
15. **Nền CDP (mục 1.1, 4):** định danh nhiều số, nhiều kênh cho một khách; đồng ý theo mục đích và kênh; dòng sự kiện thống nhất; ngày quan trọng; giai đoạn vòng đời; hồ sơ khách 360.
16. **Việc cần làm và hàng chờ duyệt thống nhất (mục 4):** mọi việc của người (hẹn gọi lại, gọi hậu bán, nhắc thay lõi, xác nhận tiền, duyệt giảm giá…) nằm trong `tasks` và `approvals`; luật sinh việc cấu hình được.
5. Hồ sơ lead: thông tin người đặt, người nhận, dịp tặng, ngân sách, sản phẩm quan tâm; giai đoạn; dòng hoạt động; ghi kết quả cuộc gọi; hẹn gọi lại.
6. Ghi nhận cuộc gọi ở **chế độ gọi ngoài hệ thống** (chưa có tổng đài, mục 10): telesale gọi bằng điện thoại hoặc Zalo, ghi kết quả trên CRM. Dựng sẵn lớp adapter tổng đài và adapter giả lập để khi có số tổng đài chỉ cần cắm vào.
7. Hộp thư Zalo OA: nhận và trả lời tin ngay trên hồ sơ.
8. Danh mục tra cứu: lý do thất bại, nguồn, dịp tặng, kết quả cuộc gọi, ngân sách, với bộ mặc định ở mục 6.
13. **Bán hàng (mục 8):** sản phẩm, SKU, bảng giá; tồn kho nhiều kho với phiếu kho, giữ hàng, serial, kiểm kê; combo; chính sách khuyến mãi, giao lắp, đặt cọc, thanh toán, bảo hành, đổi trả, giới hạn giảm giá; báo giá có link gửi khách; đơn hàng quà tặng hai người; ghi nhận và xác nhận thanh toán; phiếu bảo hành; báo cáo bán hàng cơ bản. Nhập, xuất CSV vì Đại Việt không có API.
14. **Nhân sự và hiệu suất (mục 9):** hồ sơ nhân sự, ca trực và chấm công nhẹ, nghỉ, chỉ tiêu, bộ chỉ số theo vai trò, menu Đội ngũ riêng, kèm cặp, trình bàn giao khi nghỉ việc.
11. Nhập dữ liệu cũ đang làm thủ công (bảng tính, danh bạ) qua file CSV mẫu, có bước xem trước, báo dòng lỗi và dòng trùng.
12. Lịch ca trực cấu hình được (mục 7).
9. Báo cáo cơ bản: lead theo nguồn, tỷ lệ gọi trong 5 phút, tỷ lệ liên hệ được, phễu giai đoạn, hiệu suất từng telesale.
10. Nhật ký kiểm toán (audit log) cho mọi thao tác nhạy cảm.
17. **Trợ lý AI tự trả lời tin nhắn (Owner chốt 12/10):** AI trả lời trước tin Messenger, Zalo trên kênh Owner bật, chuyển cho người khi khẩn cấp hoặc khách cần gọi, khách cần gọi thì tự thành lead (mục 10.7).

### Ngoài phạm vi tháng 1 (không tự ý làm)

Các đấu nối ngoài tháng 1 trong mục 10.3 (chỉ khai báo trong sổ đăng ký và hiện "Sắp có" ở Cài đặt, không viết adapter), AI agent khác ngoài tự trả lời tin nhắn (tóm tắt cuộc gọi, chấm lead, gộp hộ), app giao lắp cho kỹ thuật viên và video bàn giao (giai đoạn 1 cập nhật bước giao tay trên đơn), trả góp, gộp hộ tự động, báo cáo nâng cao. (Bảng Kanban lead theo giai đoạn đã làm trong menu Lead theo chốt 12/10, mục 16.) Chừa sẵn chỗ trong mô hình dữ liệu nhưng không dựng màn hình.

---

## 3. Công nghệ

| Lớp | Lựa chọn |
|---|---|
| Web | Next.js 16 (App Router), TypeScript `strict`. Bản này đổi nhiều API so với bản cũ: đọc `AGENTS.md` và tài liệu trong `node_modules/next/dist/docs/` trước khi viết code Next |
| UI | Tailwind CSS 4 + shadcn/ui (Radix), tùy biến theo token trong `DESIGN.md`, khai báo ở `app/globals.css`. Máy chủ shadcn bị chặn trong môi trường cloud, nên thành phần được chép tay vào `components/ui/` theo đúng mẫu shadcn |
| Dữ liệu, xác thực, lưu trữ | Supabase: Postgres, Auth, Row Level Security, Storage, Edge Functions, Vault cho secret |
| Hàng đợi, việc nền | Bảng `jobs` trong Postgres + Supabase Cron (pg_cron) gọi Edge Function; không thêm hạ tầng mới trong tháng 1 |
| Triển khai | Vercel (web), Supabase (DB và function) |
| Kiểm tra dữ liệu vào | zod ở mọi biên: form, route handler, webhook |
| Số điện thoại | `libphonenumber-js` |
| Thời gian | `date-fns` 4 + `@date-fns/tz` (bản thay cho `date-fns-tz`); lưu UTC, hiển thị `Asia/Ho_Chi_Minh`; giờ địa phương của khách theo timezone của thị trường trong `markets` (ví dụ `Asia/Seoul`) |
| Kiểm thử | Vitest (đơn vị), Playwright (đầu cuối theo vai trò), kiểm thử RLS bằng SQL |

Không thêm thư viện lớn ngoài danh sách khi chưa hỏi.

---

## 4. Mô hình dữ liệu tháng 1

Tất cả bảng nghiệp vụ có: `id uuid pk default gen_random_uuid()`, `showroom_id uuid not null`, `created_at`, `updated_at`, `created_by`. Xóa mềm bằng `deleted_at` cho bảng chứa dữ liệu khách. Tiền lưu `bigint` đơn vị đồng, không dùng số thực.

### Bảng chính

- `showrooms` — id, name, code (`Q4`), timezone, organization_id (có thể null, chừa cho liên kết nhiều showroom).
- `markets` — cấu hình thị trường theo showroom: country_code (`VN`, `KR`, …), tên hiển thị, timezone, `call_windows` (các khung gọi tốt theo giờ địa phương của khách, theo ngày trong tuần), kênh liên lạc được phép (ví dụ ZNS chỉ cho số VN), is_active. Seed `VN` và `KR`; thêm thị trường mới không sửa code.
- `profiles` — gắn với `auth.users`: full_name, role_id, is_active, call_extension (máy nhánh tổng đài). Trạng thái đang trực **không lưu cột riêng**, đọc từ `duty_sessions` đang mở (mục 9.2).
- `households` — hộ gia đình: display_name, province, district, note. Tháng 1 chỉ tạo và gắn tay.
- `contacts` — một con người, thuộc một showroom:
  - full_name, country_of_residence (mã trong `markets` hoặc `unknown`, nhân viên xác nhận), city, province
  - household_id, relation_in_household (con trai, con gái, bố, mẹ…)
  - `contact_via_contact_id` (có thể null): người không có số riêng, liên lạc qua số của người khác trong hộ ("dùng chung số bố")
  - `lifecycle_stage` (đọc từ `customer_lifecycle`, không sửa tay)
- `contact_identities` — mọi định danh của một khách: type (`phone` | `zalo_user_id` | `fb_psid` | `email` | `tiktok`), value (số lưu dạng E.164), value_raw, is_primary, verified_at, source. **Unique (showroom_id, type, value)**: một định danh chỉ thuộc một khách; một khách có thể có nhiều định danh (số Hàn và số VN, Zalo, Facebook). Người dùng chung số thì không có định danh riêng mà dùng `contact_via_contact_id`.
- `consents` — căn cứ đồng ý theo **mục đích và kênh**: contact_id, purpose (`care` chăm sóc đơn đang có | `marketing` tin khuyến mãi, làm nóng lead | `ads_measurement` gửi dữ liệu băm về nền tảng quảng cáo), channel (`call` | `zalo_oa` | `zns` | `sms` | `email` | `all`), granted (bool), source (form quảng cáo, lời nói trong cuộc gọi, khách tự bấm…), `provided_by_contact_id` (khi thông tin do người khác cung cấp, ví dụ người đặt cung cấp số bố mẹ), granted_at, withdrawn_at. Mọi gửi tin, gọi làm nóng, gửi dữ liệu ra ngoài đều kiểm tra bảng này ở server.
- `important_dates` — ngày quan trọng của khách: contact_id, type (sinh nhật, mừng thọ, ngày cưới, ngày giỗ…), date, lặp lại hằng năm, nguồn. Nguồn cho việc nhắc dịp tặng.
- `leads` — một lần khách có nhu cầu:
  - contact_id (người đặt), recipient_contact_id (người nhận; bằng contact_id khi mua cho chính mình; null khi chưa biết)
  - `keep_surprise` (bool): không liên hệ người nhận khi người đặt chưa cho phép. Đặt ở lead, đơn tạo từ lead kế thừa. Server chặn gọi, nhắn, hiện số người nhận khi cờ bật.
  - source (enum, mục 6), source_detail jsonb (campaign_id, adset_id, ad_id, form_id, leadgen_id, page_id, zalo_event…)
  - product_interest_id, occasion_id, occasion_date, budget_range, recipient_province
  - stage (enum: `new`, `contacted`, `demo`, `quoted`, `deposit`, `won`, `lost`), lost_reason_id. Quy tắc chuyển giai đoạn ở mục 6, Giai đoạn lead.
  - assigned_to, assigned_at, first_contact_at, sla_due_at
  - `window_wait_until` (có thể null): lead đang chờ khung gọi của thị trường khách (mục 7)
  - score (int, tháng 1 tính bằng luật đơn giản)
- `events` — **dòng sự kiện thống nhất của CDP**, chỉ thêm, không sửa, không xóa: type, occurred_at, contact_id, household_id, lead_id, order_id, actor_type (`user` | `system` | `ai` | `customer`), actor_id, payload jsonb. Gồm cả sự kiện bán hàng và hậu bán: `lead_created`, `call`, `zalo_in`, `zalo_out`, `note`, `stage_change`, `assignment`, `merge`, `quote_sent`, `quote_viewed`, `quote_accepted`, `order_status_changed`, `payment_recorded`, `payment_confirmed`, `delivery_step`, `warranty_created`, `warranty_claim`, `consent_changed`, `task_done`… Không lưu số điện thoại đầy đủ hay nội dung tin nhắn trong payload (nội dung tin nằm ở `messages`).
- `activities` — view trên `events` cho dòng hoạt động của hồ sơ lead, khách, hộ, đơn.
- `customer_lifecycle` — giai đoạn vòng đời và tín hiệu của từng khách (mục 1.1): stage, stage_since, last_interaction_at, total_paid, orders_count, owned_products, open_tasks, flags (bảo hành mở, khiếu nại, ngủ đông). Tính lại khi có sự kiện mới và gom hằng đêm.
- `calls` — provider, provider_call_id (unique), direction, from_e164, to_e164, agent_id, started_at, duration_sec, status (`answered`, `missed`, `busy`, `failed`), recording_path (Storage), outcome_id.
- `conversations`, `messages` — channel (`zalo` tháng 1), external_user_id, contact_id, last_inbound_at; messages: direction, external_message_id (unique), text, attachments jsonb, sent_by.
- Danh mục: `lead_sources`, `lost_reasons`, `occasions`, `call_outcomes` (đều có `showroom_id`, `label`, `sort`, `is_active`).
- `assignment_rules` — mode (`round_robin`), working_hours, sla_minutes (mặc định 5), max_uncontacted_per_person (N). Khung gọi theo thị trường đọc từ `markets`.
- `tasks` — **mọi việc cần người làm**: type (`callback` hẹn gọi lại | `first_contact` | `post_delivery_call` gọi hỏi thăm sau giao | `consumable_reminder` nhắc thay lõi | `occasion_reminder` nhắc dịp tặng | `reactivation` làm nóng lại | `delivery_step` | `warranty_followup` | `data_fix` sửa số sai, thiếu thông tin…), title, contact_id, lead_id, order_id, assigned_to, due_at, priority, status (`open` | `done` | `cancelled` | `missed`), done_at, outcome, source (`user` | `rule` | `ai`), rule_key. Một lead có thể có nhiều hẹn gọi lại; hoàn thành, lỡ hẹn được ghi lại để tính chỉ số.
- `task_rules` — luật sinh việc theo sự kiện hoặc theo lịch, cấu hình được: rule_key, trigger (sự kiện hoặc lịch), điều kiện, loại việc, hạn (ví dụ 3 ngày sau `delivery_step = installed`), người nhận (người bán trên đơn, người giữ lead, hàng chung), is_active. Seed bộ luật cho từng giai đoạn vòng đời ở mục 1.1.
- `approvals` — **hàng chờ duyệt dùng chung**: type (`discount` | `payment_confirm` | `stock_count` | `ai_proposal` từ tháng 2…), entity, entity_id, requested_by (người hoặc agent AI), reason, payload, status (`pending` | `approved` | `rejected` | `expired`), decided_by, decided_at, decision_note. Người đề xuất không tự duyệt được đề xuất của mình (trừ Owner, có ghi nhận riêng trong báo cáo kiểm soát).
- `notifications` — thông báo trong ứng dụng (chuông): user_id, type, title, link, read_at. Không chứa số điện thoại đầy đủ hay nội dung tin nhắn.
- `webhook_events` — hộp nhận thô: provider, external_id, signature_valid, payload jsonb, status (`received`, `processed`, `failed`), error, unique (provider, external_id).
- `integrations` — một dòng cho mỗi đấu nối trong sổ đăng ký; cấu trúc chi tiết ở mục 10.2.
- `jobs` — type, payload, run_at, attempts, status, last_error.
- `audit_logs` — actor_type (`user` | `system` | `ai`), actor_id, action, entity, entity_id, metadata jsonb, ip, at. Không cho sửa, không cho xóa. Không chứa số điện thoại đầy đủ hay nội dung tin nhắn.

### Bảng phân quyền

- `roles` — key, name, is_system.
- `permissions` — key, group, description, `grantable` (false với các quyền chỉ Owner: không cấp được qua vai trò lẫn quyền riêng từng người), `sensitive` (seed từ code, mục 5).
- `role_permissions` — role_id, permission_key.
- `user_permission_overrides` — user_id, permission_key, effect (`grant` | `revoke`), set_by, set_at.

Bảng bán hàng (sản phẩm, giá, kho, combo, chính sách, báo giá, đơn, thanh toán, bảo hành) mô tả ở mục 8. Bảng nhân sự và chỉ số (hồ sơ nhân sự, phiên trực, nghỉ, chỉ tiêu, chỉ số theo ngày, kèm cặp) mô tả ở mục 9.

Chừa sẵn (tạo bảng khi cần, không dựng màn hình tháng 1): `opportunities`.

---

## 5. Phân quyền bật tắt

Đây là yêu cầu cốt lõi của chủ hệ thống. Làm đúng nguyên tắc sau.

### Nguyên tắc

1. **Quyền hiệu lực = quyền của vai trò, cộng các quyền được cấp riêng, trừ các quyền bị thu riêng.** Thu riêng luôn thắng cấp riêng. Người bị khóa (`is_active = false`) không có quyền nào.
2. **Chỉ Owner** được thay đổi quyền, vai trò, mời và khóa người dùng. Các quyền đánh dấu "chỉ Owner" trong bảng dưới (`grantable = false`) không cấp được cho vai trò khác **và** không cấp riêng được cho từng người; ràng buộc này kiểm ở database.
3. **Thực thi ở cơ sở dữ liệu**, không chỉ ở giao diện. Mọi bảng có RLS. Giao diện ẩn nút chỉ để dễ dùng; dữ liệu không có quyền thì server không được gửi xuống trình duyệt.
4. Bật tắt quyền có hiệu lực ở **lần tải trang hoặc lần gọi tiếp theo**, không cần triển khai lại.
5. Mọi thay đổi quyền ghi vào `audit_logs` kèm trạng thái trước và sau.
6. Quyền mới thêm vào code mặc định **tắt** với mọi vai trò trừ Owner.

### Hàm kiểm tra

- SQL: `public.has_perm(perm text) returns boolean`, `security definer`, đọc vai trò và override của `auth.uid()`. Dùng trong mọi policy RLS.
- TypeScript: `can(user, perm)` dùng cho giao diện, lấy danh sách quyền hiệu lực một lần mỗi request (server component) rồi truyền xuống.
- Không viết điều kiện kiểu `if (role === 'telesale')` trong code. Luôn kiểm tra theo quyền.

### Danh sách quyền tháng 1

| Nhóm | Quyền | Ý nghĩa |
|---|---|---|
| Lead | `lead.view_own` | Xem lead được giao cho mình |
| | `lead.view_all` | Xem mọi lead của showroom |
| | `lead.create` | Tạo lead tay |
| | `lead.edit_own` / `lead.edit_all` | Sửa lead của mình / mọi lead |
| | `lead.assign` | Giao, chuyển lead cho người khác |
| | `lead.import` | Nhập lead từ file |
| | `lead.export` | Xuất danh sách khách ra file |
| | `lead.delete` | Xóa mềm lead |
| | `lead.mark_lost` | Đánh dấu thất bại |
| | `lead.receive` | Được phân lead tự động khi đang trực (thay cho kiểm tra theo tên vai trò) |
| Khách | `contact.phone_reveal` | Xem đầy đủ số điện thoại của mọi khách |
| | `contact.phone_reveal_assigned` | Xem số đầy đủ của người đặt và người nhận thuộc lead đang được giao cho mình, để gọi khi chưa có tổng đài; số người nhận bị chặn khi lead bật "Giữ bất ngờ" |
| | `contact.merge` | Gộp hai hồ sơ trùng |
| | `household.manage` | Tạo hộ, gắn thành viên vào hộ |
| Cuộc gọi | `call.make` | Gọi từ CRM |
| | `call.recording_own` / `call.recording_all` | Nghe ghi âm của mình / của mọi người |
| Tin nhắn | `message.zalo_send` | Gửi tin Zalo OA |
| | `message.view_all` | Xem mọi hội thoại, kể cả không gắn lead của mình |
| Danh mục | `catalog.view` / `catalog.manage` | Xem / sửa danh mục tra cứu (nguồn, dịp tặng, lý do thất bại…) |
| Sản phẩm | `product.view` | Xem sản phẩm, giá bán, tồn khả dụng |
| | `product.manage` | Thêm, sửa sản phẩm, SKU, danh mục sản phẩm |
| | `product.view_cost` | Xem giá vốn, biên lợi nhuận |
| | `price.manage` | Sửa bảng giá |
| Tồn kho | `inventory.view` | Xem tồn kho, sổ kho |
| | `inventory.document` | Lập phiếu nhập, xuất, chuyển kho, kiểm kê |
| | `inventory.post` | Ghi sổ phiếu kho |
| | `inventory.count_approve` | Duyệt chênh lệch kiểm kê |
| Combo | `combo.manage` | Tạo, sửa combo |
| Chính sách | `policy.view` | Xem chính sách đang áp |
| | `policy.manage` | Tạo, sửa, bật tắt chính sách |
| Báo giá, đơn | `quote.create` | Tạo, gửi báo giá |
| | `order.view_own` / `order.view_all` | Xem đơn của mình / mọi đơn |
| | `order.create` | Tạo đơn |
| | `order.edit_own` / `order.edit_all` | Sửa đơn của mình / mọi đơn |
| | `order.discount_approve` | Duyệt đơn có mức giảm vượt giới hạn |
| | `order.cancel` | Hủy đơn |
| | `order.delete` | Xóa đơn nhập sai, chạy thử: ẩn khỏi danh sách, doanh số, báo cáo (chỉ Owner, không cấp được) |
| | `order.allow_backorder` | Cho đặt trước khi chưa đủ hàng |
| | `order.export` | Xuất danh sách đơn ra file |
| Thanh toán | `payment.record` | Ghi nhận khoản khách trả, kèm chứng từ |
| | `payment.confirm` | Xác nhận tiền đã về |
| | `payment.refund` | Ghi hoàn tiền |
| Đội ngũ | `staff.view` | Xem danh sách và hồ sơ làm việc của nhân sự |
| | `staff.manage` | Sửa hồ sơ nhân sự, xếp ca, duyệt nghỉ |
| | `staff.offboard` | Chạy trình bàn giao khi nghỉ việc (chỉ Owner, không cấp được) |
| | `target.manage` | Đặt chỉ tiêu |
| | `kpi.own` | Xem chỉ số của mình |
| | `kpi.team` | Xem chỉ số của từng người trong đội |
| | `kpi.leaderboard` | Xem bảng xếp hạng có tên người khác |
| | `attendance.view_team` | Xem giờ trực, nghỉ của đội |
| | `coaching.manage` | Viết, đọc ghi chú kèm cặp |
| Giao, bảo hành | `delivery.update` | Cập nhật bước giao lắp |
| | `warranty.manage` | Tạo, sửa phiếu bảo hành |
| Báo cáo | `report.own` / `report.team` | Báo cáo của mình / cả đội |
| Cài đặt | `settings.assignment` | Sửa luật phân lead |
| | `settings.integrations` | Kết nối Meta, Zalo, tổng đài |
| | `settings.users` | Mời, khóa người dùng (chỉ Owner) |
| | `settings.permissions` | Bật tắt quyền (chỉ Owner, không cấp được) |
| Kiểm toán | `audit.view` | Xem nhật ký kiểm toán |

### Mặc định theo vai trò

| Quyền | Owner | Sale admin | Telesale |
|---|---|---|---|
| lead.view_own | ✓ | ✓ | ✓ |
| lead.view_all | ✓ | ✓ | |
| lead.create | ✓ | ✓ | ✓ |
| lead.edit_own | ✓ | ✓ | ✓ |
| lead.edit_all | ✓ | ✓ | |
| lead.assign | ✓ | ✓ | |
| lead.import | ✓ | ✓ | |
| lead.export | ✓ | | |
| lead.delete | ✓ | | |
| lead.mark_lost | ✓ | ✓ | ✓ |
| lead.receive | | | ✓ |
| contact.phone_reveal | ✓ | ✓ | |
| contact.phone_reveal_assigned | ✓ | ✓ | ✓ khi chưa có tổng đài |
| contact.merge | ✓ | ✓ | |
| household.manage | ✓ | ✓ | ✓ |
| call.make | ✓ | ✓ | ✓ |
| call.recording_own | ✓ | ✓ | ✓ |
| call.recording_all | ✓ | ✓ | |
| message.zalo_send | ✓ | ✓ | ✓ |
| message.view_all | ✓ | ✓ | |
| catalog.view | ✓ | ✓ | ✓ |
| catalog.manage | ✓ | ✓ | |
| product.view | ✓ | ✓ | ✓ |
| product.manage | ✓ | ✓ | |
| product.view_cost | ✓ | | |
| price.manage | ✓ | | |
| inventory.view | ✓ | ✓ | ✓ |
| inventory.document | ✓ | ✓ | |
| inventory.post | ✓ | ✓ | |
| inventory.count_approve | ✓ | | |
| combo.manage | ✓ | | |
| policy.view | ✓ | ✓ | ✓ |
| policy.manage | ✓ | | |
| quote.create | ✓ | ✓ | ✓ |
| order.view_own | ✓ | ✓ | ✓ |
| order.view_all | ✓ | ✓ | |
| order.create | ✓ | ✓ | ✓ |
| order.edit_own | ✓ | ✓ | ✓ |
| order.edit_all | ✓ | ✓ | |
| order.discount_approve | ✓ | | |
| order.cancel | ✓ | ✓ | |
| order.delete | ✓ | | |
| order.allow_backorder | ✓ | ✓ | |
| order.export | ✓ | | |
| payment.record | ✓ | ✓ | ✓ |
| payment.confirm | ✓ | ✓ | |
| payment.refund | ✓ | | |
| staff.view | ✓ | ✓ | |
| staff.manage | ✓ | | |
| staff.offboard | ✓ | | |
| target.manage | ✓ | | |
| kpi.own | ✓ | ✓ | ✓ |
| kpi.team | ✓ | ✓ | |
| kpi.leaderboard | ✓ | ✓ | |
| attendance.view_team | ✓ | ✓ | |
| coaching.manage | ✓ | ✓ | |
| delivery.update | ✓ | ✓ | |
| warranty.manage | ✓ | ✓ | |
| report.own | ✓ | ✓ | ✓ |
| report.team | ✓ | ✓ | |
| settings.assignment | ✓ | ✓ | |
| settings.integrations | ✓ | | |
| settings.users | ✓ | | |
| settings.permissions | ✓ | | |
| audit.view | ✓ | | |

`lead.receive` là ngoại lệ của nguyên tắc 6: quyền này mô tả việc được giao chứ không phải việc được phép, nên Owner không có mặc định. Owner hoặc sale admin muốn nhận lead thì Owner tự bật riêng.

### Bảo vệ dữ liệu khách khỏi bị mang đi

- Số điện thoại hiện theo quyền (Owner chốt 18/10, mục 16): người có `contact.phone_reveal` thấy ngay số đầy đủ của mọi khách mình xem được; người có `contact.phone_reveal_assigned` thấy ngay số đầy đủ của người đặt và người nhận thuộc lead đang giao cho mình. Người khác chỉ thấy số dạng che (`+82 10••••4471`, `090•••215`), số đầy đủ **không được gửi xuống trình duyệt** của họ. Người nhận đang Giữ bất ngờ luôn là bản che, kể cả với Owner. Database quyết định qua view `contact_identity_display` (cột `display`). Telegram luôn ghi số che.
- **Chế độ gọi** là một cài đặt của showroom:
  - `external` (mặc định tháng 1, chưa có tổng đài): telesale có `contact.phone_reveal_assigned` bấm **Gọi** thì server trả số đầy đủ của đúng lead đang được giao cho họ, mở `tel:` trên điện thoại hoặc hiện số để bấm, và **ghi audit log mỗi lần**. Lead đã chuyển cho người khác thì mất quyền xem số ngay.
  - `provider` (khi có tổng đài): nút Gọi gọi API server, server lấy số và gọi qua tổng đài; telesale không cần thấy số. Khi chuyển sang chế độ này, Owner tắt `contact.phone_reveal_assigned` của vai trò Telesale.
- Báo cáo cho Owner: số lần xem số theo từng người mỗi ngày, cảnh báo khi một người xem số bất thường so với số cuộc gọi họ ghi nhận.
- Mỗi lần bấm Gọi (server trả số để gọi) hoặc xuất file đều ghi `audit_logs`. Số hiện sẵn trên màn theo quyền ở trên không ghi từng lượt xem.
- Xuất file chỉ người có `lead.export`, giới hạn số dòng mỗi lần, ghi log đầy đủ.
- Không ghi số điện thoại, nội dung tin nhắn vào log ứng dụng hay công cụ theo dõi lỗi.
- Giá vốn không được gửi xuống trình duyệt cho người không có `product.view_cost`, kể cả trong dữ liệu ẩn của combo hay báo cáo.
- Sale admin có `kpi.team` và `coaching.manage` chỉ xem được người do mình quản lý trực tiếp (`staff_profiles.manager_id`) cộng các telesale; không xem được chỉ số, ghi chú của Owner hay sale admin khác.
- Người ghi nhận một khoản thanh toán không được tự xác nhận chính khoản đó, kể cả khi có `payment.confirm` (trừ Owner).
- Khóa một người dùng (kể cả không qua trình bàn giao) thì ngay trong cùng giao dịch: thu hồi phiên, chuyển mọi lead đang mở của họ về hàng "Chưa phân", chuyển việc đang mở về hàng chung, báo sale admin.
- Gọi, nhắn, gửi dữ liệu ra ngoài đều kiểm tra `consents` theo mục đích và kênh ở server. Chăm sóc đơn đang có (`care`) không cần đồng ý marketing; làm nóng lead, tin khuyến mãi, gửi chuyển đổi về nền tảng quảng cáo thì cần.

---

## 6. Thu lead: nguồn và dữ liệu cần thu

### Trường bắt buộc với mọi lead

- Ít nhất một định danh liên lạc trong `contact_identities` (số điện thoại, Zalo, Facebook…).
- `source` và `source_detail`.
- `country_of_residence` của người đặt (mã thị trường trong `markets` hoặc `unknown`). Nếu nguồn không cho biết, suy từ đầu số; vẫn không rõ thì để `unknown` và telesale bắt buộc chọn ở cuộc gọi đầu. Nhân viên sửa được khi khách cho biết khác (ví dụ số VN nhưng đang sống ở Hàn).
- Dòng `consents` tương ứng với nguồn (ví dụ form quảng cáo có ô đồng ý), kèm nguồn của sự đồng ý.

### Bốn thông tin telesale phải hỏi ở cuộc gọi đầu

Mua cho ai (chính mình, hoặc người nhận là ai, quan hệ gì); người nhận ở tỉnh nào; dịp mua (dịp tặng và ngày nếu có, hoặc "dùng cho gia đình"); ngân sách. Thêm sản phẩm quan tâm. Màn hình hồ sơ hiển thị ô thiếu thông tin rõ ràng; không cho chuyển lead sang `demo` và **không cho tạo báo giá** khi chưa đủ bốn thông tin này. Ngày quan trọng nghe được trong cuộc gọi (sinh nhật bố, mừng thọ mẹ) ghi vào `important_dates`.

### Giai đoạn lead

- `new` → `contacted` → `demo`: người chuyển tay (có điều kiện ở trên). `contacted` cũng tự đặt khi có liên hệ đi đầu tiên.
- Từ `quoted` trở đi giai đoạn **chỉ sinh từ báo giá và đơn**, người không kéo tay được: gửi báo giá đầu tiên thì `quoted`; đơn `deposit_paid`, hoặc đơn được duyệt thu khi giao chuyển `ready_to_ship`, thì `deposit`; đơn `completed` thì `won`.
- `lost` cần lý do; đánh thất bại không xóa các việc đã lên lịch mà hủy chúng kèm lý do.

### Theo từng nguồn

| Nguồn (`source`) | Cách vào | Dữ liệu thu | Ghi chú |
|---|---|---|---|
| `meta_lead_ads` | Webhook trường `leadgen` của Page, sau đó gọi Graph API lấy `field_data` theo `leadgen_id` | Họ tên, SĐT, quốc gia đang sống, tỉnh người nhận, sản phẩm quan tâm, dịp tặng; `ad_id`, `adset_id`, `campaign_id`, `form_id`, `page_id`, `created_time` | Đề xuất câu hỏi form theo đúng các trường này. Giữ ID quảng cáo để tháng 2 đẩy chuyển đổi ngược về Meta |
| `zalo_oa` | Webhook sự kiện OA (theo dõi OA, gửi tin, gửi thông tin) | `zalo_user_id`, tên hiển thị, nội dung tin đầu, SĐT nếu khách chia sẻ | Tin đầu tiên từ người lạ tạo **khách đang hỏi** (khách và hội thoại, chưa phải lead), chia cho telesale đang trực trả lời; Sale admin chuyển thành lead khi thấy tiềm năng (mục 16). Khách đã có lead mở thì nối vào lead đó |
| `hotline` | Webhook cuộc gọi đến của tổng đài (khi có `call_provider`; tháng 1 nhập tay) | Số gọi đến, thời điểm, máy nhánh nhận, trạng thái, ghi âm | Cuộc gọi nhỡ từ số lạ tự tạo lead, ưu tiên gọi lại |
| `walk_in` | Sale admin hoặc telesale nhập nhanh | Họ tên, SĐT, sản phẩm đã xem, ghi chú | Tháng 2 thay bằng QR check-in |
| `tiktok_live` | Nhập nhanh từ bình luận | Tên tài khoản, SĐT hoặc Zalo khách để lại, nội dung bình luận | Chưa có API chính thức ổn định cho bình luận live; không tự cào dữ liệu |
| `referral` | Nhập tay | Như trên, kèm `referrer_contact_id` | |
| `import` | File CSV có mẫu tải về | Theo cột mẫu; báo cáo dòng lỗi, dòng trùng | Chỉ người có `lead.import`. Đây là đường đưa dữ liệu thủ công trước đây vào hệ thống: cột mẫu gồm họ tên, SĐT, quốc gia, tỉnh người nhận, sản phẩm, ngày liên hệ gần nhất, ghi chú, người phụ trách cũ. Có bước xem trước và cho chọn cách xử lý trùng (bỏ qua, cập nhật, tạo hoạt động) |

### Danh mục mặc định (seed, sửa được trong Cài đặt)

Showroom chưa có danh mục chuẩn. Seed bộ sau, đội dùng thử 2 tuần rồi điều chỉnh:

- **Nguồn lead:** Facebook Ads nhắm người Việt tại Hàn; Facebook Ads trong nước; Tin nhắn Facebook; Zalo OA; Live TikTok; KOC, KOL; TikTok Shop; Khách đến showroom; Hotline; Giới thiệu từ khách cũ; Dữ liệu cũ nhập lại.
- **Dịp tặng:** Tết; 20/10; 8/3; Sinh nhật; Mừng thọ; Vu Lan; Tân gia; Không có dịp, dùng cho gia đình.
- **Kết quả cuộc gọi:** Nghe máy, quan tâm; Nghe máy, chưa quan tâm; Hẹn gọi lại; Không nghe máy; Thuê bao, sai số; Đã gọi qua Zalo, quan tâm; Đã gọi qua Zalo, không trả lời.
- **Lý do thất bại:** Giá cao; Đã mua nơi khác; Chưa tin mua từ xa; Người nhận không muốn nhận; Không giao được tới khu vực; Hết nhu cầu, chỉ hỏi giá; Không liên lạc được sau 5 lần; Sai số, số ảo; Trùng lead.
- **Ngân sách:** Dưới 30tr; 30–50tr; 50–80tr; Trên 80tr; Chưa rõ.

### Chuẩn hóa số điện thoại

- Lưu cả `value_raw` và giá trị E.164 trong `contact_identities`.
- Mặc định vùng phân tích theo `country_of_residence`: VN thì `0912…` thành `+84912…`; KR thì `010-1234-5678` thành `+821012345678`; thị trường khác theo `markets`.
- Số không hợp lệ: vẫn tạo lead, gắn cờ `phone_invalid`, đưa vào hàng chờ sale admin kiểm tra.
- Viết unit test cho các dạng số thật hay gặp: có dấu cách, dấu chấm, gạch ngang, có hoặc không có `+`, đầu `84`, đầu `82`, số Hàn bỏ số 0 đầu.

### Chống trùng

1. Tìm khách qua `contact_identities` theo số điện thoại, rồi Zalo, rồi Facebook. Định danh mới của cùng một khách (ví dụ khách cho thêm số VN) được thêm vào khách đó, không tạo khách mới. Số đang được người khác dùng chung (`contact_via_contact_id`) không bao giờ làm gộp hai người.
2. Có contact và có lead đang mở (stage khác `won`, `lost`): **không tạo lead mới**. Thêm activity `lead_created` với nguồn mới vào lead cũ, báo cho người đang giữ lead.
3. Có contact, lead cũ đã `lost` hơn 30 ngày hoặc đã `won`: tạo lead mới, gắn cùng contact.
4. Mọi quyết định gộp ghi activity `merge` kèm lý do.

---

## 7. Phân lead và SLA

- Chỉ phân cho người có quyền `lead.receive`, đang hoạt động, đang trực (có `duty_sessions` đang mở) và không có ngày nghỉ trong `absences`. Không kiểm tra theo tên vai trò.
- **Ca làm việc chưa được sắp xếp**, nên lịch ca là bảng cấu hình (`shifts`: tên ca, ngày trong tuần, giờ bắt đầu, giờ kết thúc theo giờ VN; `shift_members`). Seed gợi ý để đội thử:
  - Ca ngày: 08:30–17:30 giờ VN, thứ Hai đến thứ Bảy, cho khách trong nước và lead mới.
  - Ca tối: 16:30–21:00 giờ VN, phủ khung gọi tốt của khách ở Hàn (19:00–22:30 giờ Hàn, tương đương 17:00–20:30 giờ VN).
  - Ca Chủ nhật: 09:00–17:00 giờ VN, vì Chủ nhật là ngày nghỉ phổ biến của khách đi làm, trong nước lẫn ở nước ngoài.
- Ngoài mọi ca: lead vẫn được nhận và chống trùng, nhưng SLA tính từ đầu ca kế tiếp; sale admin thấy danh sách lead đến ngoài giờ.
- Chế độ tháng 1: vòng tròn, bỏ qua người đang có quá N lead chưa liên hệ (N cấu hình được). Lead đang chờ khung gọi không tính vào N.
- **Khung gọi theo thị trường:** mỗi thị trường trong `markets` có khung gọi tốt theo giờ địa phương của khách (seed: VN theo giờ làm việc; KR 19:00–22:30 giờ Hàn ngày thường, cả ngày cuối tuần). Lead đến ngoài khung của thị trường khách thì **chưa giao**: đặt `window_wait_until` là đầu khung gần nhất, hiển thị "Gọi lúc 19:00 giờ Hàn" (giờ theo thị trường của khách). Đến đầu khung, job giao lead cho người đang trực lúc đó, rồi SLA bắt đầu tính. Nhờ vậy lead không nằm ở người đã hết ca.
- Hẹn gọi lại là việc trong `tasks` (một lead có thể có nhiều hẹn); gợi ý giờ hẹn luôn nằm trong khung gọi của thị trường khách.
- SLA mặc định 5 phút trong giờ làm việc, tính đến `first_contact_at` (cuộc gọi đi đầu tiên, có kết nối hay không đều tính, hoặc tin Zalo đi đầu tiên).
- Quá SLA: thông báo trong ứng dụng cho sale admin, lead hiện ở mục "Quá hạn" trên trang chủ của sale admin.
- Không có telesale trực: lead vào hàng "Chưa phân", báo sale admin.
- Mọi lần giao, chuyển ghi activity `assignment`.
- **Khách đang hỏi** (tin Messenger, Zalo của người lạ, chưa phải lead): hội thoại chia vòng cho người đang trực theo cùng điều kiện trên (`conversations.assigned_to`), không tính SLA lead; không ai trực thì người xem mọi hội thoại được báo, có người bật Trực thì chia lại. Sale admin, Owner (`lead.assign`) giao lại hội thoại và bấm **Chuyển thành lead**: lead giao cho người đang trả lời hội thoại, đã có tin trả lời thì tính là đã liên hệ, chưa thì tính SLA như lead mới.

---

## 8. Bán hàng: sản phẩm, tồn kho, combo, chính sách, đơn hàng

Showroom không có API từ Đại Việt, nên CRM là nơi duy nhất quản lý hàng hóa và đơn của showroom. Phần này phải đúng về tiền và tồn kho trước khi đẹp.

### 8.1 Nguyên tắc

1. **Tiền và tồn kho chỉ tính ở server.** Một hàm định giá duy nhất (8.5) dùng cho báo giá, đơn hàng và màn hình thử chính sách. Không tin tổng tiền gửi từ trình duyệt.
2. **Tồn kho chỉ thay đổi qua phiếu kho.** Không sửa số tồn trực tiếp. Mọi thay đổi là một dòng trong sổ kho bất biến (`stock_movements`); số tồn được cập nhật trong cùng giao dịch bằng trigger.
3. **Đơn lưu ảnh chụp tại thời điểm chốt.** Giá, chính sách đã áp, tên sản phẩm được sao vào đơn. Sửa bảng giá hay chính sách sau đó không làm đổi đơn cũ.
4. **Tách người bán và người xác nhận tiền.** Telesale ghi nhận thanh toán; chỉ người có `payment.confirm` xác nhận tiền đã về.
5. Tiền lưu `bigint` đơn vị đồng. Số lượng là số nguyên.
6. Đơn quà tặng có hai người: **người đặt** (trả tiền, có thể ở tỉnh khác hoặc nước khác) và **người nhận** (địa chỉ giao), dùng lại `contacts` và `households`. Mua cho chính mình thì người nhận là người đặt.

### 8.2 Sản phẩm và giá

- `product_categories` — cây danh mục: Ghế massage, Máy lọc nước, Lõi lọc và vật tư, Quà tặng kèm, Phụ kiện.
- `products` — sản phẩm gốc: name, category_id, brand, description, images, `warranty_months`, `requires_installation`, `installation_crew_size` (ghế cần 2 người), `weight_kg`, `dimensions`, `delivery_class` (`parcel` hàng nhỏ gửi vận chuyển | `bulky` hàng cồng kềnh cần xe và đội lắp), `track_serial` (ghế, máy lọc: có; lõi lọc, quà: không), `is_sellable`, `is_gift_only` (chỉ dùng làm quà tặng), status.
- `product_variants` — SKU bán thật: sku (unique theo showroom), product_id, tên phiên bản (màu, phiên bản), barcode, `cost_price` (giá vốn, chỉ người có `product.view_cost` thấy), is_active.
- `consumable_links` — sản phẩm chính và vật tư thay định kỳ: máy lọc nước → lõi lọc, `replacement_cycle_months`. Khi đơn hoàn tất, sinh lịch nhắc thay lõi cho hộ gia đình.
- `price_lists` — bảng giá: name (Giá niêm yết, Giá online…), channel áp dụng, valid_from, valid_to, is_default.
- `price_list_items` — variant_id, price. Lịch sử giá giữ nguyên, không ghi đè.
- Nhập, xuất CSV cho sản phẩm, SKU, bảng giá (Đại Việt gửi file, admin nhập).

### 8.3 Tồn kho

> Từ 18/10/2026 không áp dụng: showroom không quản lý kho, xem mục 16, "Bán hàng không quản lý kho".

- `warehouses` — kho: Kho showroom Q4, Kho Đại Việt (kho ảo, admin cập nhật tay theo số Đại Việt báo), Hàng trưng bày. Có thể thêm kho khi mở showroom mới.
- `stock_levels` — variant_id, warehouse_id, `on_hand`, `reserved`; `available = on_hand − reserved` (cột sinh hoặc view).
- `stock_movements` — sổ kho bất biến: type (`receipt` nhập từ Đại Việt, `sale_out` xuất bán, `transfer_out`, `transfer_in`, `return_in` khách trả, `adjust_plus`, `adjust_minus` kiểm kê, `demo_in`, `demo_out`), variant_id, warehouse_id, qty, ref (phiếu, đơn), reason, actor_id, at. Không cho sửa, không cho xóa; sai thì lập phiếu điều chỉnh.
- `stock_documents` — phiếu kho gom nhiều dòng: phiếu nhập, phiếu xuất, phiếu chuyển kho, phiếu kiểm kê; trạng thái nháp → đã ghi sổ. Chỉ phiếu đã ghi sổ mới sinh `stock_movements`.
- `serial_units` — với sản phẩm `track_serial`: serial, variant_id, warehouse_id, status (`in_stock` | `reserved` | `sold` | `demo` | `returned` | `defective`), order_item_id. Gán serial lúc xuất kho giao hàng; serial là căn cứ bảo hành.
- **Giữ hàng:** đơn chuyển sang đã cọc thì tạo giữ hàng (`stock_reservations`: order_item_id, warehouse_id, qty, expires_at). Hết hạn giữ theo chính sách đặt cọc mà chưa thanh toán đủ thì job nhả hàng và báo người phụ trách đơn.
- **Không bán âm:** không xác nhận đơn khi `available` không đủ, trừ khi bật cờ "Đặt trước, chờ hàng về" cho đơn đó (cần `order.allow_backorder`) và ghi ngày dự kiến có hàng.
- Cảnh báo tồn thấp theo ngưỡng từng SKU; đề xuất số cần đặt thêm từ Đại Việt dựa trên đơn đang giữ và tốc độ bán 30 ngày.
- Kiểm kê: phiếu kiểm kê theo kho, nhập số đếm thực tế, hệ thống sinh chênh lệch, người có `inventory.count_approve` duyệt mới ghi sổ.

### 8.4 Combo

- `combos` — name, code, mô tả, ảnh, `pricing_mode` (`fixed_price` giá trọn gói | `sum_minus` tổng giá lẻ trừ một khoản), price hoặc discount, valid_from, valid_to, channels, status.
- `combo_items` — variant_id, qty, `is_gift` (món tặng kèm giá 0).
- Ví dụ: "Ghế DV-X9 + gối massage cổ (tặng)", "Gói quà mừng thọ: máy lọc nước + thiệp video", "Combo 2 ghế cho 2 nhà".
- Tồn của combo = số combo lắp được từ tồn khả dụng của các thành phần trong kho chọn; hiển thị, không lưu.
- Khi bán, combo được tách thành các dòng thành phần trong đơn (giữ `combo_id` để báo cáo), mỗi dòng giữ hàng và gán serial riêng. Giá combo phân bổ về từng dòng theo tỷ lệ giá lẻ để báo cáo doanh thu theo SKU đúng.
- Owner thấy biên lợi nhuận combo (cần `product.view_cost`).

### 8.5 Chính sách

`policies` — mỗi chính sách: type, name, status (`draft` | `active` | `paused` | `expired`), valid_from, valid_to, channels, `priority`, `stackable`, `version`, `rules` jsonb kiểm tra bằng schema zod riêng theo `type`. Sửa chính sách đang chạy tạo phiên bản mới; đơn cũ giữ phiên bản đã áp.

| Loại (`type`) | Nội dung quy tắc | Ví dụ |
|---|---|---|
| `promotion` | Điều kiện (SKU, danh mục, combo, giá trị đơn tối thiểu, kênh, nhóm khách: khách cũ, khách được giới thiệu, người đặt ở Hàn) và lợi ích (giảm %, giảm tiền, tặng SKU, miễn phí lắp, miễn phí giao) | Quà 20/10: đặt trước 13/10 tặng gối cổ và miễn phí lắp |
| `delivery` | Vùng giao (nội thành TP.HCM, tỉnh, theo tỉnh), phí giao, phí lắp theo `delivery_class`, thời gian giao dự kiến, ngày chốt đơn để kịp dịp lễ | Miền Trung trước Tết: chốt đơn trước 15/01 |
| `deposit` | Mức cọc tối thiểu (tiền hoặc %), số ngày giữ hàng, điều kiện hoàn cọc | Cọc tối thiểu 10 triệu, giữ hàng 14 ngày |
| `payment` | Phương thức được nhận (chuyển khoản tài khoản công ty, tiền mặt tại showroom, thu khi giao), ghi chú cho khách ở Hàn | Khách ở Hàn chỉ chuyển khoản qua ngân hàng, kiều hối hợp pháp |
| `warranty` | Thời hạn theo danh mục hoặc SKU, điều kiện, quy trình | Ghế 5 năm khung, 2 năm motor |
| `return` | Số ngày đổi trả, điều kiện, phí | Đổi trong 7 ngày nếu lỗi kỹ thuật |
| `discount_limit` | Mức giảm tối đa người bán tự áp theo vai trò; vượt mức thì đơn vào hàng chờ duyệt | Telesale 5%, Sale admin 5%, vượt mức Owner duyệt |

**Hàm định giá** `lib/sales/pricing.ts`:

```ts
priceQuote(input: {
  lines: { variantId?: string; comboId?: string; qty: number; manualDiscount?: Discount }[];
  context: { showroomId: string; channel: string; buyerCountry: 'VN' | 'KR' | 'other';
             customerTags: string[]; recipientProvince?: string; date: Date; sellerId: string };
}): {
  lines: PricedLine[];            // giá lẻ, giảm, thành tiền từng dòng (combo đã tách)
  appliedPolicies: AppliedPolicy[];
  fees: { delivery: number; installation: number };
  totals: { subtotal: number; discount: number; fees: number; total: number };
  deposit: { minimum: number; holdDays: number };
  approvalsNeeded: { reason: string; policyId?: string }[];
  warnings: string[];             // thiếu hàng, quá ngày chốt dịp lễ…
}
```

- Hàm thuần, không đọc ngẫu nhiên, không phụ thuộc giờ máy (nhận `date` từ ngoài); dữ liệu chính sách và giá được nạp trước rồi truyền vào.
- Thứ tự áp: chọn chính sách `promotion` thỏa điều kiện theo `priority`; chính sách không `stackable` loại các chính sách thấp hơn cùng phạm vi; giảm tay của người bán áp sau cùng và kiểm tra `discount_limit`.
- Unit test bao phủ: cộng dồn và không cộng dồn, combo có quà, giảm vượt mức cần duyệt, phí giao theo tỉnh, hết hạn chính sách đúng ngày, làm tròn tiền.
- Màn hình **Thử chính sách**: chọn SKU, kênh, tỉnh, ngày, xem hàm định giá trả gì trước khi bật chính sách.

### 8.6 Báo giá

- `quotes`, `quote_items` — tạo từ hồ sơ lead; gồm người đặt, người nhận, các dòng, kết quả hàm định giá, `valid_until`, trạng thái (`draft` | `sent` | `viewed` | `accepted` | `expired` | `rejected`).
- Gửi khách bằng **link báo giá công khai có mã khó đoán** (`/q/<token>`, hết hạn theo `valid_until`): trang di động, tiếng Việt, ảnh sản phẩm, chính sách giao lắp, bảo hành, hướng dẫn chuyển khoản. Không hiện số điện thoại đầy đủ hay thông tin nội bộ. Ghi nhận lượt xem.
- Khách đồng ý (nhân viên bấm "Khách đã đồng ý" hoặc khách bấm trên trang) thì sinh đơn hàng từ báo giá, chạy lại hàm định giá để kiểm tra không có gì thay đổi; có thay đổi thì báo người bán.

### 8.7 Đơn hàng

- `orders` — mã đơn theo showroom (`Q4-2610-0001`: mã showroom, năm tháng, số thứ tự), lead_id (giữ nguồn quảng cáo để gửi chuyển đổi sau này), quote_id, `buyer_contact_id`, `recipient_contact_id`, địa chỉ giao (tỉnh, huyện, xã, chi tiết), `is_gift`, `gift_message`, `keep_surprise` (kế thừa từ lead; không liên hệ người nhận khi người đặt chưa cho phép), channel, seller_id, ảnh chụp định giá, totals, `paid_amount`, `balance_due`, yêu cầu xuất hóa đơn (cá nhân hoặc công ty, mã số thuế), status.
- `order_items` — variant_id, combo_id, qty, giá, giảm, thành tiền, `is_gift`, serial_unit_id (khi xuất kho).
- `order_policy_applications` — ảnh chụp chính sách đã áp (id, version, lợi ích).
- `payments` — order_id, type (`deposit` | `balance` | `refund`), method, amount, reference (mã giao dịch, nội dung chuyển khoản), ảnh chứng từ (Storage riêng tư), status (`recorded` | `confirmed` | `rejected`), recorded_by, confirmed_by. Tháng sau, `bank_webhook` tự tạo dòng `confirmed` khi khớp.
- **Trạng thái đơn:**

```
draft → pending_approval (nếu cần duyệt) → confirmed → deposit_paid (giữ hàng)
      → ready_to_ship (đã thanh toán đủ hoặc được phép thu khi giao)
      → delivering → installed → completed
Nhánh: cancelled (nhả giữ hàng, ghi hoàn tiền nếu có) · return_requested → returned
```

- Mỗi lần chuyển trạng thái kiểm tra điều kiện: `confirmed` cần đủ người nhận và địa chỉ; `ready_to_ship` cần đủ tiền theo chính sách thanh toán hoặc được duyệt thu khi giao; `delivering` cần phiếu xuất kho đã ghi sổ và serial đã gán; `completed` sinh bảo hành và lịch thay vật tư.
- Đồng bộ với lead theo mục 6, Giai đoạn lead: đơn `deposit_paid` (hoặc được duyệt thu khi giao) đưa lead sang `deposit`; `completed` đưa lead sang `won`; `cancelled` không tự đổi lead, hỏi người bán.
- Hậu bán: `completed` phát sự kiện để `task_rules` sinh việc chăm sóc (gọi hỏi thăm sau giao, nhắc thay lõi theo `consumable_links`, nhắc hết hạn bảo hành, mời giới thiệu) và đưa khách sang giai đoạn vòng đời "Đang sử dụng".
- Các bước giao lắp chi tiết (xác nhận người nhận, xuất kho, giao và lắp, video bàn giao, đánh giá) lưu ở `deliveries`; giai đoạn này cập nhật tay trên đơn, app cho kỹ thuật viên làm sau.
- `warranties` — tạo khi đơn hoàn tất: serial, ngày bắt đầu, ngày hết hạn theo chính sách, chủ sở hữu (người nhận, người dùng trong hộ), link phiếu bảo hành điện tử.
- Đơn trên sàn (TikTok Shop) về sau đi vào cùng bảng `orders` với `channel` tương ứng qua đấu nối.

### 8.8 Báo cáo bán hàng (cơ bản)

Doanh thu theo ngày, tuần, tháng và tiến độ mục tiêu; doanh thu theo SKU, combo, kênh, người bán, thị trường người đặt (theo `markets`); đơn theo trạng thái; tiền cọc đang giữ; công nợ còn phải thu; tồn kho và giá trị tồn (giá vốn chỉ cho người có `product.view_cost`); hàng sắp hết; giữ hàng sắp hết hạn.

---

## 9. Nhân sự và hiệu suất

Phạm vi là **quản lý đội bán hàng trong CRM**: hồ sơ làm việc, ca trực, nghỉ, chỉ tiêu, chỉ số hiệu suất, kèm cặp, bàn giao khi nghỉ việc. **Không phải phần mềm nhân sự, tiền lương.** Không lưu CCCD, tài khoản ngân hàng, mức lương, hợp đồng lao động trong CRM.

Chỉ số nhân sự có **menu riêng "Đội ngũ"**, tách khỏi menu "Báo cáo" (báo cáo kinh doanh).

### 9.1 Hồ sơ nhân sự

- `staff_profiles` (một dòng cho mỗi `profiles`): mã nhân viên, chức danh hiển thị (Telesale, Sale admin, Tiếp khách showroom…), vai trò hệ thống (`role_id`, quyết định quyền), người quản lý trực tiếp, ngày vào làm, trạng thái làm việc (`probation` thử việc | `active` chính thức | `on_leave` nghỉ dài | `offboarded` đã nghỉ), số nội bộ, máy nhánh tổng đài, kỹ năng (ví dụ: nói tiếng Hàn, chuyên ghế massage, chuyên máy lọc nước), khu vực hoặc nhóm khách phụ trách.
- `staff_status_history` — mọi lần đổi trạng thái, vai trò, quản lý: trước, sau, người đổi, thời điểm.
- Kỹ năng dùng được trong luật phân lead về sau (ví dụ ưu tiên lead nói tiếng Hàn cho người có kỹ năng tương ứng).

### 9.2 Ca trực, chấm công nhẹ, nghỉ

- Dùng lại `shifts`, `shift_members` ở mục 7.
- `duty_sessions` — mỗi lần bật, tắt công tắc **Trực**: user_id, started_at, ended_at, nguồn (người dùng tự bật, hệ thống tự tắt khi hết ca, quản lý tắt hộ). Đây là chấm công nhẹ để biết giờ trực thực tế, không dùng tính lương.
- So khớp với ca đã xếp: vào trực trễ, tắt trực sớm, giờ trực thực tế so với giờ ca.
- Tự tắt trực khi hết ca cộng 30 phút hoặc không có thao tác 60 phút trong ca, có cảnh báo trước.
- `absences` — nghỉ phép, nghỉ ốm, công tác: ngày, loại, người duyệt. Ngày nghỉ thì không phân lead, và chỉ tiêu được tính theo tỷ lệ ngày làm thực tế.

### 9.3 Chỉ tiêu

- `targets` — user_id, kỳ (`week` | `month`), period_start, metric_key, target_value, set_by, set_at.
- `target_templates` — chỉ tiêu mẫu theo vai trò, Owner áp hàng loạt cho cả nhóm rồi chỉnh riêng từng người.
- Chỉ tiêu tính theo tỷ lệ cho người vào làm hoặc nghỉ giữa kỳ.
- Gợi ý chỉ tiêu mặc định cho telesale (sửa được): doanh thu đơn đã cọc theo tháng, số đơn đã cọc, số cuộc gọi đã ghi mỗi ngày làm việc, tỷ lệ gọi trong SLA, tỷ lệ đủ thông tin bắt buộc sau cuộc gọi đầu.

### 9.4 Định nghĩa chỉ số

Mọi chỉ số khai báo một chỗ trong `lib/kpi/definitions.ts` (key, tên tiếng Việt, công thức bằng lời, nguồn dữ liệu, đơn vị, chiều tốt: cao hơn tốt hay thấp hơn tốt, vai trò áp dụng). Màn hình Đội ngũ, chỉ tiêu và cảnh báo đều đọc từ đây, nên một chỉ số chỉ có một cách tính.

**Hai cách đo, luôn ghi rõ đang dùng cách nào:**

- **Theo kỳ:** việc xảy ra trong kỳ (số cuộc gọi tuần này, doanh thu tháng này).
- **Theo lô lead:** lấy lead nhận trong kỳ, theo dõi kết quả về sau (lead nhận tháng 10 chốt được bao nhiêu, kể cả chốt sang tháng 11). Tỷ lệ chuyển đổi chỉ tính theo cách này để công bằng.

**Telesale**

| Nhóm | Chỉ số |
|---|---|
| Hoạt động | Lead được giao; lead đã liên hệ; cuộc gọi đã ghi; cuộc gọi có người nghe; tin Zalo đã gửi; thời lượng gọi (khi có tổng đài) |
| Tốc độ | Tỷ lệ liên hệ trong SLA; thời gian liên hệ đầu tiên (trung vị); số lead quá hạn SLA; tỷ lệ hẹn gọi lại thực hiện đúng giờ (trong ±15 phút); lead chưa chạm quá 24 giờ |
| Chất lượng | Tỷ lệ đủ 4 thông tin bắt buộc sau cuộc gọi đầu; tỷ lệ liên hệ được; tỷ lệ lead → demo, video call; demo → báo giá; báo giá → đặt cọc; tỷ lệ chốt lead → đặt cọc (theo lô lead); phân bố lý do thất bại |
| Kết quả | Doanh thu đơn đã cọc; doanh thu đơn hoàn tất; số đơn; giá trị đơn trung bình; mức giảm trung bình; tỷ lệ đơn phải xin duyệt giảm; tỷ lệ hủy đơn; số đơn bán chéo trong hộ |
| Tuân thủ | Số lần xem số điện thoại trên số cuộc gọi đã ghi; số lần xuất file; lead bị đánh thất bại khi chưa đủ 3 lần liên hệ |

**Sale admin**

| Nhóm | Chỉ số |
|---|---|
| Điều phối | Thời gian lead nằm ở hàng chưa phân (trung vị); số lead phải phân lại; số lead quá hạn của đội chưa được xử lý quá 30 phút |
| Tiền | Thời gian từ lúc ghi nhận đến lúc xác nhận thanh toán (trung vị); số khoản chờ xác nhận quá 4 giờ làm việc; số khoản bị từ chối |
| Kho, đơn | Thời gian ghi sổ phiếu kho; chênh lệch kiểm kê; tỷ lệ đơn giao đúng ngày hẹn; giữ hàng hết hạn mà chưa xử lý |
| Kênh | Tin Zalo OA được trả lời trong 10 phút (khi admin phụ trách kênh) |

Vai trò mới thêm sau (tiếp khách showroom, marketing, editor) được gán bộ chỉ số bằng cấu hình, không sửa code.

**Quy tắc công bằng và chống làm đẹp số:**

1. Doanh thu ghi cho **người bán trên đơn** (`seller_id`). Lead chuyển người giữa chừng thì ghi cho người tạo đơn; mọi lần chuyển đều nằm trong lịch sử để Owner xem lại khi có tranh chấp.
2. Tỷ lệ chốt luôn hiện kèm **cơ cấu nguồn lead** của người đó và so với trung bình đội trên cùng nguồn, vì lead từ khách giới thiệu dễ chốt hơn lead quảng cáo.
3. Đánh thất bại sớm (chưa đủ 3 lần liên hệ, hoặc lý do "Không liên lạc được" mà chưa gọi đủ các khung giờ) được đếm riêng và cảnh báo.
4. Cuộc gọi ghi tay ở chế độ gọi ngoài hệ thống được đánh dấu khác cuộc gọi có tổng đài xác nhận.
5. Chỉ số của người có ngày nghỉ được tính theo ngày làm thực tế.

### 9.5 Tính toán

- Chỉ số trong ngày tính trực tiếp từ dữ liệu; các ngày trước gom vào `kpi_daily` (user_id, date theo giờ VN, metric_key, value) bằng job chạy mỗi đêm. Có lệnh chạy lại cho một khoảng ngày khi sửa công thức.
- Chỉ số theo lô lead tính lại hằng đêm cho các lô còn mở (lead nhận trong 90 ngày gần nhất).
- Mọi số trên màn hình bấm vào được để mở danh sách bản ghi tạo nên số đó (ví dụ "Quá hạn SLA: 4" mở 4 lead tương ứng).

### 9.6 Kèm cặp

- `coaching_notes` — ghi chú của quản lý về một nhân viên: ngày, nội dung, mục tiêu cải thiện, hạn xem lại. Chỉ người viết, Owner và người có `coaching.manage` đọc được; **nhân viên được nhắc không đọc được** trừ khi người viết bật "Chia sẻ với nhân viên".
- Khi có tổng đài và ghi âm: phiếu chấm cuộc gọi theo tiêu chí (chào hỏi, hỏi đủ 4 thông tin, xử lý lo ngại, chốt bước tiếp). Làm sau giai đoạn 1.

### 9.7 Nghỉ việc và bàn giao

Trình bàn giao gồm 4 bước, chỉ Owner thực hiện:

1. Khóa tài khoản và thu hồi mọi phiên đăng nhập ngay. Theo mục 5, lead và việc đang mở của người này lập tức về hàng "Chưa phân" và hàng chung (đánh dấu nguồn "Bàn giao"), nên bỏ dở trình bàn giao cũng không để việc kẹt ở người đã nghỉ.
2. Liệt kê toàn bộ lead đang mở, hẹn gọi lại, báo giá, đơn chưa hoàn tất, hội thoại đang giữ.
3. Chọn người nhận (một người hoặc chia vòng tròn cho nhóm), chuyển hàng loạt, ghi activity `assignment` với lý do "Bàn giao do nghỉ việc".
4. Xuất biên bản bàn giao. Lịch sử và chỉ số của người đã nghỉ vẫn giữ để báo cáo.

### 9.8 Thưởng doanh số (sau giai đoạn 1)

Chừa chỗ, chưa làm: `commission_rules` (tỷ lệ theo doanh thu đơn hoàn tất, theo SKU hoặc combo, theo bậc đạt chỉ tiêu) và bảng ước tính thưởng. Chỉ Owner và chính nhân viên đó xem được phần của họ. Kết quả là số ước tính để đối chiếu, không thay sổ lương.

---

## 10. Đấu nối

### 10.1 Quy tắc chung cho mọi đấu nối

1. Trước khi viết code cho một đấu nối, đọc tài liệu chính thức hiện hành của nhà cung cấp và ghi những điểm đã kiểm chứng (endpoint, cách ký, thời hạn token, giới hạn gửi tin, điều kiện gói) vào `docs/integrations/<key>.md`. Không dựa vào trí nhớ. Các điều kiện ghi trong mục 10.3 là hiện trạng tại 10/2026, phải kiểm tra lại khi làm.
2. Chỉ dùng đường kết nối **chính thức** của nhà cung cấp. Danh sách cấm ở mục 10.6.
3. Webhook nhận vào `webhook_events` trước, trả `200` nhanh, xử lý bằng job. Chống xử lý trùng bằng `(provider, external_id)`.
4. Kiểm tra chữ ký mọi webhook. Chữ ký sai thì lưu với `signature_valid = false` và không xử lý.
5. Secret để trong Supabase Vault hoặc biến môi trường server, không bao giờ ở client hay trong repo.
6. Viết theo lớp adapter để đổi nhà cung cấp không ảnh hưởng nghiệp vụ.
7. **Mỗi kênh nhắn tin chỉ có một nơi trả lời.** Nếu kênh đang được trả lời ở công cụ khác (ví dụ Pancake), CRM chỉ đọc kênh đó.
8. Có job đối soát định kỳ cho đấu nối nào nhà cung cấp cho phép lấy lại dữ liệu, phòng webhook bị lỡ.
9. Chỉ Owner (`settings.integrations`) được kết nối, ngắt, đổi cấu hình. Mọi thao tác ghi `audit_logs`.

### 10.2 Khung kỹ thuật: sổ đăng ký đấu nối

Mọi đấu nối, kể cả chưa làm, được khai báo trong `lib/integrations/registry.ts`. Màn hình Cài đặt, Tích hợp (mục 11.2) đọc từ sổ này, nên thêm đấu nối mới chỉ cần thêm một mục và một adapter.

```ts
type IntegrationGroup = 'channels' | 'calls' | 'ads_measurement' | 'finance' | 'operations' | 'ai';
type Capability =
  | 'inbound_leads' | 'inbound_messages' | 'outbound_messages'
  | 'inbound_calls' | 'outbound_calls' | 'inbound_orders'
  | 'inbound_payments' | 'outbound_events' | 'outbound_invoices'
  | 'file_storage' | 'email' | 'ai_processing';

interface IntegrationDefinition {
  key: string;                       // 'meta_lead_ads', 'zalo_oa'…
  name: string;                      // tên hiển thị tiếng Việt
  description: string;               // một câu, lời người dùng hiểu
  group: IntegrationGroup;
  phase: 'month_1' | 'month_2' | 'month_3' | 'when_available' | 'optional';
  implemented: boolean;              // false thì hiện "Sắp có"
  capabilities: Capability[];
  prerequisites: { key: string; label: string; helpUrl?: string }[]; // checklist Owner tự đánh dấu
  configSchema: ZodSchema;           // cấu hình không bí mật
  secrets: string[];                 // tên secret lưu trong Vault
  supportsReplyMode?: boolean;       // kênh nhắn tin
  connect?(ctx): Promise<ConnectResult>;      // OAuth hoặc nhập khóa
  healthCheck?(ctx): Promise<HealthResult>;
  sendTest?(ctx): Promise<TestResult>;        // "Gửi dữ liệu thử"
  disconnect?(ctx): Promise<void>;
}
```

Bảng `integrations` (mỗi showroom một dòng cho mỗi `key`):

- `key`, `status` (`not_available` | `not_connected` | `connecting` | `connected` | `error` | `paused`), `enabled`
- `reply_mode` cho kênh nhắn tin: `crm` (trả lời trên CRM) | `external` (trả lời ở công cụ khác, CRM chỉ đọc) | `off`
- `config` jsonb (theo `configSchema`), `secret_ref`
- `prerequisites_done` jsonb (Owner đánh dấu từng điều kiện)
- `connected_by`, `connected_at`, `last_event_at`, `last_success_at`, `last_error`, `last_error_at`
- `token_expires_at` cho đấu nối OAuth, có job cảnh báo trước 3 ngày

### 10.3 Danh mục đấu nối

| Key | Tên hiển thị | Nhóm | Giai đoạn | Đường kết nối chính thức | Dữ liệu | Điều kiện tiên quyết và rào cản |
|---|---|---|---|---|---|---|
| `meta_lead_ads` | Form quảng cáo Facebook | Kênh | **Tháng 1** | Webhook trường `leadgen` của Page + Graph API | Vào: lead | Ứng dụng Meta đứng tên showroom; quyền đọc lead và quản lý Page; duyệt ứng dụng và xác minh doanh nghiệp; nếu Business Manager bật quản lý quyền truy cập lead thì phải cấp quyền cho ứng dụng CRM, không thì webhook tới nhưng không đọc được lead |
| `zalo_oa` | Zalo OA | Kênh | **Tháng 1** | OA OpenAPI, OAuth, webhook | Vào: tin nhắn, người theo dõi, thông tin khách chia sẻ. Ra: tin tư vấn | OA đã xác thực; **gói Tăng trưởng trở lên** (từ 01/06/2026 gói Cơ bản và Tiêu chuẩn không mở API); gói Tăng trưởng giới hạn 100 request/phút và 3 ứng dụng ủy quyền; tin tư vấn miễn phí trong 48 giờ sau tương tác của khách, ngoài 48 giờ tính phí theo hạn mức gói; OA nhận diện khách bằng mã người dùng, không có số điện thoại trừ khi khách chia sẻ |
| `email_smtp` | Email gửi lời mời | Vận hành | **Tháng 1** | SMTP riêng cho Supabase Auth | Ra: lời mời, đặt lại mật khẩu | Tên miền `daivietshowroomq4` có bản ghi SPF, DKIM; không dùng SMTP mặc định của Supabase khi chạy thật |
| `call_provider` | Tổng đài | Gọi điện | Khi có số | API và webhook của nhà cung cấp, qua `CallProvider` | Vào: cuộc gọi, ghi âm. Ra: lệnh gọi | Chưa có số. Tháng 1 dùng adapter `external`. Tiêu chí chọn ở mục 10.4 |
| `pancake` | Pancake | Kênh | Tùy chọn, tạm thời | API, webhook do Pancake cung cấp | Vào: hội thoại, khách, đơn (tùy phạm vi gói) | Chỉ nhận dữ liệu, `reply_mode = external` cho kênh Pancake đang trả lời; kiểm tra phạm vi API của gói showroom đang dùng trước khi làm |
| `meta_messenger` | Tin nhắn Facebook | Kênh | Tháng 2 | Messenger Platform, webhook | Vào, ra: tin nhắn | Duyệt ứng dụng cho quyền nhắn tin; chỉ trả lời trong 24 giờ sau tin cuối của khách, ngoài khung cần thẻ nhân viên do Meta cấp; nếu Pancake đang nối Page thì chọn một nơi trả lời |
| `tiktok_lead_forms` | Form quảng cáo TikTok | Kênh | Tháng 2 | TikTok API for Business, lấy lead Instant Form | Vào: lead | Tài khoản quảng cáo và ứng dụng được ủy quyền |
| `tiktok_messaging` | Tin nhắn TikTok | Kênh | Khi được cấp quyền | TikTok Business Messaging API | Vào, ra: tin nhắn | Đang mở dạng thử nghiệm theo khu vực, phải có tài khoản TikTok Business và xin quyền; khách phải nhắn trước; cần xác nhận Việt Nam đã được mở |
| `tiktok_shop` | TikTok Shop | Kênh | Tháng 2–3 | TikTok Shop Open API (Partner Center) | Vào: đơn hàng | Đăng ký ứng dụng trên Partner Center, ủy quyền shop |
| `zalo_zns` | Tin ZNS | Kênh | Tháng 2–3 | ZNS qua Zalo Cloud Account | Ra: tin mẫu xác nhận đơn, lịch giao | Chỉ gửi tới số điện thoại Việt Nam; mẫu tin phải được duyệt; tính phí theo tin. Không dùng được cho người đặt ở Hàn dùng số +82 |
| `meta_capi` | Gửi chuyển đổi về Facebook | Đo lường | Tháng 2 | Conversions API | Ra: sự kiện đặt cọc, giao xong, gắn với lead gốc | Số điện thoại và email băm SHA-256 trước khi gửi; chỉ gửi khách đã đồng ý |
| `tiktok_events` | Gửi chuyển đổi về TikTok | Đo lường | Tháng 2 | TikTok Events API | Ra: sự kiện chuyển đổi | Như trên |
| `bank_webhook` | Báo tiền về tài khoản | Tài chính | Tháng 2 | Dịch vụ báo biến động số dư (ví dụ SePay, Casso) | Vào: giao dịch, tự khớp đơn theo nội dung chuyển khoản | Tài khoản đứng tên pháp nhân; tiền từ Hàn chỉ nhận qua ngân hàng hoặc kênh kiều hối hợp pháp |
| `einvoice` | Hóa đơn điện tử | Tài chính | Tháng 2–3 | API nhà cung cấp hóa đơn (MISA, Viettel, VNPT…) | Ra: hóa đơn khi đơn hoàn tất | Chọn nhà cung cấp theo pháp nhân xuất hóa đơn |
| `telegram_bot` | Thông báo Telegram cho nhân viên | Vận hành | Tháng 2 | Telegram Bot API, webhook, Mini App | Ra: thông báo việc cho nhân viên (rút gọn hoặc chi tiết theo lựa chọn từng người). Vào: nút thao tác nhanh, trả lời tin thành ghi chú trên hồ sơ, ảnh chuyển khoản thành khoản chờ xác nhận | Bot tạo qua BotFather, token trong Vault; tên miền HTTPS; không gửi số điện thoại, nội dung tin của khách; chỉ nhân viên đã tự liên kết |
| `file_storage` | Lưu video bàn giao | Vận hành | Tháng 2 | Supabase Storage (mặc định) hoặc Google Drive | Lưu video, ảnh lắp đặt | Bucket riêng tư, link ký ngắn hạn |
| `ai_speech` | Chuyển ghi âm thành văn bản | AI | Tháng 3 | API chuyển giọng nói tiếng Việt | Vào: ghi âm. Ra: bản chép | Cần tổng đài có ghi âm; bật tắt được |
| `ai_llm` | Trợ lý AI | AI | **Tháng 1** (tự trả lời tin nhắn, chốt 12/10); tóm tắt, chấm lead, gộp hộ: tháng 3 | Claude Messages API hoặc OpenAI Responses API (ChatGPT), Owner chọn theo mô hình (`docs/integrations/ai_llm.md`) | Ra: tin trả lời khách trên Messenger, Zalo OA | API key Anthropic hoặc OpenAI trong Vault; không gửi số điện thoại, email, giấy tờ tùy thân sang mô hình (che trước khi gửi); bật tắt theo kênh; giới hạn chi phí tháng; tự trả lời là ngoại lệ của "mọi kết quả AI là đề xuất có người xác nhận" (mục 10.7) |

### 10.4 Chi tiết các đấu nối tháng 1

#### Form quảng cáo Facebook (`meta_lead_ads`)

- Showroom tự sở hữu Facebook Page và Zalo OA, nên ứng dụng Meta và OA đứng tên showroom; Owner tự kết nối ở màn hình Tích hợp. Viết hướng dẫn từng bước cho Owner trong `docs/integrations/meta_lead_ads.md`.
- Xác thực webhook: phản hồi `hub.challenge`; kiểm tra `X-Hub-Signature-256` bằng app secret.
- Nhận `leadgen_id` → gọi Graph API lấy chi tiết bằng Page access token.
- Cấu hình trong Cài đặt: chọn Page, chọn các form cần nhận, **ánh xạ câu hỏi của form sang trường lead** (họ tên, SĐT, quốc gia đang sống, tỉnh người nhận, sản phẩm, dịp tặng). Form mới chưa ánh xạ thì lead vẫn vào, phần chưa ánh xạ lưu trong `source_detail` và hiện cảnh báo cho Owner.
- Job đối soát lấy lead theo form trong 24 giờ gần nhất.

#### Zalo OA (`zalo_oa`)

- OAuth cho OA; access token ngắn hạn, job làm mới token trước khi hết hạn, cảnh báo khi làm mới thất bại.
- Webhook nhận tin và sự kiện; kiểm tra chữ ký theo tài liệu Zalo.
- Giao diện hiện còn bao lâu được nhắn miễn phí và trạng thái tính phí ngoài khung; không khóa cứng ô soạn, nhưng hiện rõ khi tin sẽ tính phí và đếm số tin ngoài khung đã dùng trong tháng so với hạn mức gói.
- Ánh xạ tài khoản nhân viên OA với người dùng CRM để biết ai trả lời.
- Ghi nhớ: khách ở Hàn dùng số +82 vẫn nhắn OA bình thường vì OA nhắn theo mã người dùng. Kịch bản tele phải mời khách quan tâm OA ngay cuộc gọi đầu.

#### Tổng đài (`call_provider`)

- **Showroom chưa có số tổng đài.** Tháng 1 chạy chế độ `external` (mục 5). Interface để cắm nhà cung cấp sau:

```ts
interface CallProvider {
  makeCall(input: { agentExtension: string; toE164: string; leadId: string }): Promise<{ providerCallId: string }>;
  parseWebhook(req: Request): Promise<NormalizedCallEvent | null>;
  getRecording(providerCallId: string): Promise<ReadableStream | null>;
}
```

- Adapter `external` (không gọi gì, chỉ ghi nhận thủ công) và adapter `mock` để kiểm thử. Adapter thật làm khi anh chốt nhà cung cấp.
- Chế độ `external`: ghi kết quả bắt buộc chọn kênh đã gọi (điện thoại, Zalo) và kết quả; SLA tính theo lần ghi đầu tiên; không có ghi âm.
- Tiêu chí chọn tổng đài (ghi vào `docs/integrations/call_provider.md`): có API gọi ra và webhook sự kiện cuộc gọi; trả file ghi âm qua API; có app trên điện thoại cho telesale; cước gọi đi Hàn Quốc; thủ tục đầu số hotline.
- Ghi âm tải về Storage riêng tư, phát qua URL ký ngắn hạn, kiểm quyền `call.recording_own` hoặc `call.recording_all`.

#### Email (`email_smtp`)

- Cấu hình SMTP cho Supabase Auth; mẫu email lời mời và đặt lại mật khẩu bằng tiếng Việt, gửi từ tên miền showroom.

#### Danh mục sản phẩm

- **Đại Việt không có API.** Sản phẩm, giá, tồn kho do sale admin cập nhật bằng màn hình hoặc nhập CSV; có xuất CSV gửi ngược cho Đại Việt. Không dựng đồng bộ tự động, không cào dữ liệu từ hệ thống của Đại Việt.

### 10.5 Ghi chú cho các đấu nối sau tháng 1

- **Messenger:** chỉ là cửa vào, không dùng để nuôi lead vì giới hạn 24 giờ. Mục tiêu của telesale là xin số hoặc chuyển khách sang Zalo OA trong 24 giờ đầu.
- **Pancake:** nếu dùng, chọn phương án lai: Form Facebook và Zalo OA nối thẳng CRM; Pancake giữ hộp thư kênh nào đội đang quen dùng, đẩy hội thoại về CRM, `reply_mode = external` cho kênh đó. Khi Messenger nối thẳng được thì chuyển kênh đó về `crm` và tắt chiều đọc từ Pancake để không trùng tin.
- **Chuyển đổi về Facebook và TikTok:** cần `source_detail` của lead giữ nguyên ID quảng cáo từ tháng 1, nên tháng 1 không được bỏ các trường này.
- **ZNS:** chỉ dùng cho người nhận hoặc khách trong nước có số Việt Nam; người đặt ở Hàn dùng Zalo OA.
- **Ngân hàng:** nội dung chuyển khoản theo mã đơn để tự khớp; giao dịch không khớp vào hàng chờ sale admin.
- **AI:** bật từng chức năng riêng trong Cài đặt; mặc định tắt; có nhật ký chi phí.

### 10.6 Không tích hợp (cấm)

Không viết code, không cài thư viện, không dùng dịch vụ bên thứ ba cho các đường sau, kể cả khi được yêu cầu nhanh:

| Đường | Lý do | Thay thế |
|---|---|---|
| Tự động hóa **Zalo cá nhân** (thư viện không chính thức, đăng nhập bằng QR, giả lập) | Zalo không có API cho tài khoản cá nhân; tự động hóa vi phạm điều khoản và có thể bị khóa tài khoản; dữ liệu khách nằm trong điện thoại nhân viên | Tài khoản nhân viên của Zalo OA; trong giai đoạn chuyển đổi, telesale ghi tay "Đã nhắn qua Zalo" trên CRM và mời khách quan tâm OA |
| Tin nhắn TikTok qua đăng nhập QR hoặc dịch vụ không chính thức | Không chính thức, rủi ro khóa tài khoản | Chờ quyền Business Messaging API |
| Cào bình luận live TikTok | Không có API công khai | Ghim form hoặc link Zalo OA trong live; admin tạo lead tay |
| Cào dữ liệu từ hệ thống của Đại Việt | Không có API, không được phép | Nhập, xuất CSV |

Nếu sau này nhà cung cấp mở đường chính thức, cập nhật mục này và sổ đăng ký trước khi làm.

### 10.7 Khung AI (thiết kế từ giai đoạn 1, làm từ tháng 2)

**Ngoại lệ đã chốt 12/10/2026: AI tự trả lời tin nhắn khách** (mức "tự làm", Owner bật theo kênh ở Cài đặt, Trợ lý AI; chi tiết `docs/integrations/ai_llm.md`):

- AI trả lời trước mọi tin Messenger, Zalo trên kênh được bật, mọi lúc.
- AI chuyển cho người khi: khẩn cấp; khiếu nại, bảo hành; khách cần gọi, muốn mua; hỏi sức khỏe; xin giảm giá; khách muốn gặp nhân viên; AI không biết.
- Khách để số, xin gọi, muốn mua thì tự thành lead, giao người đang trực, tính SLA như lead mới.
- AI chỉ dùng sản phẩm, giá niêm yết, ưu đãi, chính sách đang chạy và kiến thức Owner viết. AI không tự giảm giá, không gửi số tài khoản, luôn tự giới thiệu là trợ lý tự động.
- Nhân viên **Tiếp quản** hoặc tự gửi tin thì AI dừng ở hội thoại đó; **Trả lại AI** để chạy lại.
- Tin AI không tính là nhân viên đã liên hệ (không dừng SLA).
- Mỗi lượt ghi `ai_runs`: lý do, token, chi phí. Chạm giới hạn chi phí tháng thì AI tự dừng và chuyển người.
- AI chạy ở server bằng các hàm database riêng (`start_ai_run`, `queue_ai_reply`, `ai_handoff`). Các hàm này tự kiểm chế độ trả lời, đồng ý, giữ bất ngờ, khung nhắn miễn phí như khi nhân viên gửi.

Đã chốt: tháng 2 dựng **MCP server bản chỉ đọc** (`mcp_server` trong sổ đăng ký, nhóm `ai`) làm nền cho trợ lý AI trong CRM; tháng 3 bật trợ lý AI (`ai_llm`) và các tool ghi. Giai đoạn 1 chỉ khai báo "Sắp có", không cài thư viện MCP, nhưng mọi nghiệp vụ phải đi qua lớp dùng chung (`lib/leads`, `lib/sales`, `lib/tasks`, `lib/cdp`) để MCP gọi lại đúng các hàm đó.

1. **Danh tính.** Trợ lý trong CRM chạy **dưới quyền của người đang dùng** (RLS và `has_perm` áp như người đó). Agent chạy nền (làm nóng lead, nhắc dịp tặng, gộp hộ) là một tài khoản máy có vai trò riêng trong `roles`, không có `contact.phone_reveal*`, `product.view_cost`, `*.export`.
2. **Bốn mức hành động:** đọc; soạn nháp; đề xuất cần duyệt (vào `approvals` với type `ai_proposal`); tự làm (chỉ loại việc Owner bật riêng, mặc định không có). Tháng 2–3 chỉ dùng ba mức đầu.
3. **Truy vết.** Mọi hành động và đề xuất của AI ghi `actor_type = 'ai'` kèm agent, mô hình, dữ liệu đầu vào đã dùng (không kèm số điện thoại đầy đủ), chi phí.
4. **Luật nằm ở lớp nghiệp vụ, không chỉ trong prompt:** đồng ý theo mục đích và kênh, giữ bất ngờ, khung gọi theo thị trường, giới hạn giảm giá, câu hỏi sức khỏe và bệnh lý chuyển cho người. AI gọi cùng hàm nghiệp vụ nên không lách được.
5. **Việc AI làm tốt nhất ở sản phẩm này:** đề xuất việc tiếp theo cho từng khách (bổ sung `task_rules`), đề xuất offer phù hợp từ hồ sơ CDP và chính sách đang chạy (luôn qua hàm định giá), tóm tắt hồ sơ khách và cuộc gọi, soạn tin, đề xuất gộp hộ khi có từ 2 bằng chứng, chỉ ra nhân viên cần kèm cặp và việc quan trọng đang bị bỏ.

---

## 11. Màn hình tháng 1

### 11.1 Danh sách màn hình

Chi tiết bố cục ở `DESIGN.md`.

| Màn hình | Ai thấy (theo quyền) |
|---|---|
| Đăng nhập, nhận lời mời | Tất cả |
| Trang chủ telesale: hàng chờ gọi của tôi, SLA, hẹn gọi lại hôm nay, chỉ số của tôi | `lead.view_own` |
| Trang chủ sale admin: lead chưa phân, quá hạn SLA, tải việc từng telesale, chỉ số đội | `lead.view_all` |
| Danh sách lead, bộ lọc, giao hàng loạt | `lead.view_own` (giao: `lead.assign`) |
| Hồ sơ lead | Theo quyền xem lead |
| Khách: danh sách theo vòng đời, hồ sơ khách 360 (`DESIGN.md` 6.15) | Khách thuộc lead hoặc đơn mình được xem (`lead.view_*`, `order.view_*`) |
| Việc của tôi, hàng chờ duyệt | Việc giao cho mình; hàng chờ duyệt theo quyền duyệt tương ứng |
| Hộp thư Zalo | `message.zalo_send` hoặc `message.view_all` |
| Sản phẩm, SKU, bảng giá | `product.view` (sửa: `product.manage`, `price.manage`) |
| Tồn kho: tổng quan, sổ kho, phiếu kho, serial, kiểm kê | `inventory.view` |
| Combo | `product.view` (sửa: `combo.manage`) |
| Chính sách và Thử chính sách | `policy.view` (sửa: `policy.manage`) |
| Báo giá | `quote.create` |
| Đơn hàng: danh sách, hồ sơ đơn | `order.view_own` / `order.view_all` |
| Thanh toán chờ xác nhận | `payment.confirm` |
| Duyệt giảm giá | `order.discount_approve` |
| Bảo hành | `warranty.manage` hoặc theo quyền xem đơn |
| Trang báo giá công khai cho khách `/q/<token>` | Không cần đăng nhập, chỉ hiện dữ liệu báo giá |
| Danh mục tra cứu | `catalog.view` / `catalog.manage` |
| **Đội ngũ** (menu riêng): Tổng quan đội, Hiệu suất cá nhân, Chỉ tiêu, Ca trực và chấm công, Hồ sơ nhân sự, Kèm cặp, Bàn giao | Tổng quan và người khác: `kpi.team`; của mình: `kpi.own`; các trang con theo quyền `staff.*`, `target.manage`, `coaching.manage` |
| Báo cáo | `report.own` / `report.team` |
| Cài đặt (mục 11.2) | Theo từng quyền `settings.*` |
| Nhật ký kiểm toán | `audit.view` |

Owner có thêm chế độ **"Xem như người dùng"** (chỉ đọc) để kiểm tra một người cụ thể đang thấy gì sau khi bật tắt quyền. Chế độ này ghi audit log và không cho thao tác ghi.

### 11.2 Khu Cài đặt

Cột menu trái, mỗi mục chỉ hiện khi có quyền:

| Mục | Nội dung | Quyền |
|---|---|---|
| Người dùng | Mời, khóa, đổi vai trò, quyền riêng từng người, "Xem như" | `settings.users` |
| Phân quyền | Ma trận vai trò × quyền, tạo vai trò mới | `settings.permissions` |
| Ca trực | Lịch ca tuần, người trong ca, khung gọi của từng thị trường tương ứng | `settings.assignment` |
| Phân lead | Vòng tròn, giới hạn lead chưa gọi mỗi người, SLA phút | `settings.assignment` |
| Thị trường | Danh sách thị trường, múi giờ, khung gọi tốt, kênh liên lạc được phép | `settings.assignment` |
| Luật sinh việc | Bật tắt, sửa hạn và người nhận của từng luật trong `task_rules` | `settings.assignment` |
| Chế độ gọi | Gọi ngoài hệ thống hoặc Qua tổng đài; nhắc rà quyền xem số khi đổi | `settings.integrations` |
| Danh mục | Nguồn, dịp tặng, kết quả cuộc gọi, lý do thất bại, ngân sách | `catalog.manage` |
| Kho | Danh sách kho, ngưỡng tồn thấp từng SKU | `product.manage` |
| Chỉ số và chỉ tiêu | Bật tắt chỉ số, ngưỡng cảnh báo, chỉ tiêu mẫu theo vai trò, bật bảng xếp hạng cho cả đội | Owner |
| Bán hàng | Mẫu mã đơn, thời hạn báo giá mặc định, thông tin chuyển khoản hiển thị cho khách, mẫu phiếu bảo hành | `settings.integrations` (Owner) |
| **Tích hợp** | Mọi đấu nối trong sổ đăng ký (mục 10.3) | `settings.integrations` |
| Dữ liệu và quyền riêng tư | Xử lý yêu cầu xóa, trích xuất dữ liệu một khách; nhật ký xem số | Owner |
| Nhật ký kiểm toán | Lọc theo người, hành động, thời gian | `audit.view` |

**Trang Tích hợp:**

- Nhóm theo `group`: Kênh khách hàng, Gọi điện, Đo lường quảng cáo, Tài chính, Vận hành, AI.
- Mỗi đấu nối là một hàng: tên, một câu mô tả, nhãn giai đoạn (Tháng 1, Tháng 2…), chip trạng thái (Chưa kết nối, Đang kết nối, Đã kết nối, Lỗi, Tạm dừng, Sắp có), lần nhận dữ liệu gần nhất, các nút theo trạng thái: **Kết nối**, **Kết nối lại**, **Gửi dữ liệu thử**, **Tạm dừng**, **Ngắt kết nối**.
- Đấu nối `implemented = false` vẫn hiện với nhãn **Sắp có** và danh sách điều kiện tiên quyết để Owner chuẩn bị trước (ví dụ: "Đã nâng Zalo OA lên gói Tăng trưởng", "Đã xác minh doanh nghiệp trên Meta", "Đã chọn nhà cung cấp tổng đài"). Owner đánh dấu từng điều kiện; dữ liệu lưu ở `prerequisites_done`.
- Bấm vào hàng mở drawer chi tiết gồm các tab:
  - **Điều kiện:** checklist tiên quyết kèm link tài liệu trong `docs/integrations/`.
  - **Cấu hình:** form sinh từ `configSchema`; với Form Facebook là bảng ánh xạ câu hỏi sang trường lead; với kênh nhắn tin là **chế độ trả lời** (Trả lời trên CRM / Trả lời ở công cụ khác, CRM chỉ đọc / Tắt).
  - **Nhật ký:** 50 sự kiện gần nhất từ `webhook_events` chỉ gồm loại sự kiện, thời điểm, trạng thái xử lý, lỗi; không hiện nội dung tin nhắn hay số điện thoại.
  - **Bí mật:** chỉ hiện đã có hay chưa và ngày cập nhật, nút thay khóa; không bao giờ hiện lại giá trị.
- Lỗi viết bằng câu dễ hiểu kèm cách xử lý, ví dụ: "Không lấy được chi tiết lead vì ứng dụng chưa được cấp quyền trong phần quản lý quyền truy cập lead của Business Manager."
- Khi một kênh có `reply_mode = external`, ô soạn của kênh đó trên hồ sơ lead chuyển sang chỉ đọc với dòng "Kênh này đang được trả lời trên <tên công cụ>".
- Token sắp hết hạn hoặc đấu nối lỗi quá 30 phút: thông báo cho Owner trên chuông và trên trang chủ sale admin.

---

## 12. Bảo mật và dữ liệu cá nhân

- RLS bật cho mọi bảng trong schema `public`; không có bảng nào "tạm tắt RLS".
- Khóa `service_role` chỉ dùng trong Edge Function và route handler phía server.
- Lưu căn cứ đồng ý (thời điểm, nguồn) theo Luật Bảo vệ dữ liệu cá nhân. Có chức năng cho Owner xử lý yêu cầu xóa hoặc trích xuất dữ liệu của một khách.
- Không gửi dữ liệu khách sang dịch vụ bên thứ ba ngoài các đấu nối đã liệt kê.
- Phiên đăng nhập có thời hạn; khóa người dùng thì phiên bị thu hồi ngay.
- Sao lưu theo cơ chế của Supabase; ghi cách khôi phục vào `docs/runbook.md`.

---

## 13. Cấu trúc repo

```
app/
  (auth)/login, (auth)/invite, (auth)/join/[token]   # link mời theo vị trí: người mới tự tạo tài khoản
  (app)/home, leads, leads/[id], inbox, products, inventory, combos, policies, quotes, orders, orders/[id], payments, warranties, team/{overview, people/[id], targets, shifts, staff, coaching, offboarding}, catalog, landing-pages, reports, settings/*, audit
  q/[token]        # trang báo giá công khai
  lp/[slug]        # landing page công khai (HTML tải lên hoặc mẫu, dữ liệu CRM chèn vào), api/lp/[slug]/lead nhận form
  api/webhooks/meta, api/webhooks/zalo, api/webhooks/call/[provider]
  api/calls/make
components/        # theo DESIGN.md: shell, record, timeline, list-view, permission-matrix…
lib/
  auth/            # getSessionUser, can(), danh sách quyền
  phone/           # chuẩn hóa, che số
  leads/           # ingest, dedupe, assign, sla, market windows
  cdp/             # identities, consents, events, lifecycle, important dates
  tasks/           # tasks, task_rules, approvals, notifications
  sales/           # pricing.ts (hàm định giá), inventory.ts, orders.ts, quotes.ts, warranty.ts
  ai/              # tự trả lời tin nhắn: provider.ts (lớp chung), anthropic.ts (Claude), openai.ts (ChatGPT), errors.ts, prompt.ts, mask.ts, models.ts (mô hình, giá), auto-reply.ts
  kpi/             # definitions.ts (định nghĩa chỉ số), compute.ts, rollup.ts
  integrations/registry.ts, meta_lead_ads/, zalo_oa/, call_provider/{provider.ts, external.ts, mock.ts}, email_smtp/
  db/              # client, types sinh từ Supabase
supabase/
  migrations/      # mọi thay đổi schema
  functions/       # process-webhooks, refresh-zalo-token, sla-check, meta-reconcile
  migrations/*_reference_data.sql  # showroom, thị trường, vai trò, quyền (sinh từ lib/auth/permissions.ts), danh mục mặc định: cần ở mọi môi trường
  seed.sql         # chỉ dữ liệu giả cho dev (người dùng, khách, lead giả)
  tests/           # kiểm thử RLS bằng pgTAP
  templates/       # email lời mời, đặt lại mật khẩu tiếng Việt
docs/
  reference/daiviet-crm-q4.html
  integrations/*.md
  runbook.md
tests/
  unit/, e2e/ (theo vai trò), rls/
```

---

## 14. Cách làm việc

- Làm theo cột mốc ở mục 15. Đầu mỗi cột mốc, viết kế hoạch ngắn và chờ anh duyệt nếu có thay đổi schema hoặc quyền.
- Mỗi thay đổi schema là một migration mới; không sửa migration đã chạy. Hỏi trước mọi migration xóa cột, xóa bảng hoặc đổi kiểu dữ liệu có dữ liệu thật.
- Sau mỗi thay đổi schema, sinh lại type TypeScript từ Supabase.
- Trước khi báo xong một việc: chạy `lint`, `typecheck`, `test`, và e2e của phần liên quan. Báo rõ cái gì đã kiểm, cái gì chưa.
- Không commit secret, file `.env`, dữ liệu khách thật. Seed chỉ dùng dữ liệu giả.
- Thêm, đổi quyền: sửa `lib/auth/permissions.ts`, chạy `node scripts/gen-permission-seed.mts` và đưa khối SQL vào một migration mới; unit test sẽ báo nếu migration và code lệch nhau.
- Chữ trên giao diện viết theo `DESIGN.md` mục giọng văn. Không để chữ tiếng Anh lọt ra màn hình người dùng.
- Khi không chắc về nghiệp vụ, hỏi anh thay vì đoán. Ghi các câu hỏi mở vào `docs/open-questions.md`.

### Lệnh

```
pnpm dev            # chạy web
pnpm lint
pnpm typecheck
pnpm test           # vitest
pnpm test:e2e       # playwright
pnpm test:rls       # kiểm thử chính sách RLS (pgTAP, supabase test db)
pnpm format         # prettier
pnpm db:start       # Supabase local (cần Docker)
pnpm db:reset       # dựng lại DB local từ migration và seed (chạy trước e2e)
pnpm db:migrate     # supabase migration up
pnpm db:types       # sinh type
```

---

## 15. Cột mốc giai đoạn 1 (7 tuần) và tiêu chí nghiệm thu

### Tuần 1: nền tảng và phân quyền
- Schema, RLS, seed vai trò và quyền, đăng nhập, mời người dùng.
- Nền CDP và việc: `markets`, `contact_identities`, `consents`, `events`, `tasks`, `approvals`, `notifications` (bảng và RLS; luật sinh việc làm ở tuần 3 và 6).
- Khóa người dùng chuyển ngay lead đang mở về hàng "Chưa phân".
- Màn hình phân quyền bật tắt và "Xem như người dùng".
- **Nghiệm thu:** telesale đăng nhập không đọc được lead của người khác kể cả khi gọi API trực tiếp (có test RLS); Owner tắt `lead.create` của một telesale thì nút tạo lead biến mất và API từ chối ở lần tải tiếp theo; mọi thay đổi quyền có trong audit log.

### Tuần 2: thu lead, chống trùng, phân lead
- Webhook Meta Lead Ads, nhập tay nhanh, nhập CSV, chuẩn hóa số, chống trùng, phân vòng tròn, SLA, khung gọi theo thị trường.
- **Nghiệm thu:** lead thử từ công cụ test lead của Meta vào CRM và được giao trong dưới 30 giây; gửi cùng một số hai lần không sinh hai lead mở; lead của khách ở Hàn đến lúc 10:00 sáng giờ VN chờ tới đầu khung gọi rồi mới được giao cho người đang trực lúc đó; cùng một người có số Hàn và số VN chỉ là một khách; quá 5 phút chưa liên hệ thì sale admin thấy cảnh báo.

### Tuần 3: hồ sơ lead, cuộc gọi, Zalo
- Hồ sơ lead đầy đủ, dòng hoạt động đọc từ `events`, ghi kết quả, hẹn gọi lại (nhiều hẹn mỗi lead, trong `tasks`), bốn thông tin bắt buộc, cờ giữ bất ngờ, ngày quan trọng.
- Hồ sơ khách 360 (bản đầu): định danh, đồng ý, hộ, các lead, dòng sự kiện, việc đang mở.
- Chế độ gọi `external`: nút Gọi mở số cho đúng lead được giao, ghi audit log, tự mở bảng ghi kết quả. Adapter tổng đài và `mock` dựng sẵn.
- Nhập CSV dữ liệu thủ công cũ, lịch ca trực.
- Webhook Zalo OA, hộp thư, trả lời từ hồ sơ, làm mới token.
- **Nghiệm thu:** telesale chỉ xem được số của lead đang giao cho mình, lead chuyển đi thì mất quyền ngay, mọi lượt xem số có trong audit log; ghi kết quả một cuộc gọi dưới 30 giây; tin Zalo đến xuất hiện trên hồ sơ dưới 10 giây; không chuyển được sang `demo` và không tạo được báo giá khi thiếu thông tin bắt buộc; lead bật giữ bất ngờ thì API không trả số người nhận; nhập thử một file dữ liệu cũ có dòng trùng và dòng lỗi được báo đúng.

### Tuần 4: danh mục, báo cáo, hoàn thiện
- Sản phẩm, danh mục, báo cáo cơ bản, trang chủ theo vai trò, nhật ký kiểm toán.
- Khu Cài đặt đầy đủ (mục 11.2), trang Tích hợp hiện toàn bộ sổ đăng ký; đấu nối chưa làm hiện "Sắp có" kèm điều kiện tiên quyết.
- Kiểm thử e2e cho ba vai trò, kiểm tra trên laptop 1366px và điện thoại.
- `docs/runbook.md`: cách thêm người dùng, xoay secret, xử lý webhook lỗi, khôi phục dữ liệu.
- **Nghiệm thu:** một ngày làm việc thật của telesale chạy hết trên CRM mà không cần bảng tính; sale admin xem được tỷ lệ gọi trong 5 phút theo từng người; Owner thấy đủ mọi đấu nối trong trang Tích hợp, đánh dấu được điều kiện tiên quyết, và kênh đặt chế độ "Trả lời ở công cụ khác" thì ô soạn trên hồ sơ chuyển sang chỉ đọc.

---

### Tuần 5: sản phẩm, tồn kho, combo, chính sách
- Sản phẩm, SKU, bảng giá, nhập CSV; kho, phiếu kho, giữ hàng, serial, kiểm kê; combo; chính sách sáu loại kèm giới hạn giảm giá; hàm định giá và màn hình Thử chính sách.
- **Nghiệm thu:** không có cách nào đổi số tồn ngoài phiếu kho đã ghi sổ (có test); tồn combo tính đúng từ thành phần; hàm định giá qua toàn bộ unit test ở mục 8.5; người không có quyền giá vốn không nhận được giá vốn qua bất kỳ API nào; sửa chính sách đang chạy tạo phiên bản mới.

### Tuần 6: báo giá, đơn hàng, thanh toán, bảo hành
- Báo giá từ hồ sơ lead, link công khai cho khách; đơn quà tặng hai người; luồng trạng thái đơn; ghi nhận và xác nhận thanh toán; duyệt giảm vượt mức; phiếu bảo hành, lịch thay vật tư; luật sinh việc hậu bán và giai đoạn vòng đời khách; báo cáo bán hàng cơ bản.
- **Nghiệm thu:** một đơn đi trọn từ báo giá đến hoàn tất trên dữ liệu thử: cọc thì giữ hàng, hết hạn giữ thì nhả hàng, xuất kho bắt buộc gán serial, hoàn tất sinh bảo hành, sinh việc gọi hỏi thăm sau giao và nhắc thay lõi, đưa khách sang "Đang sử dụng" và cập nhật lead sang `won`; không kéo tay được lead sang `quoted`, `deposit`, `won`; telesale áp giảm 7% thì đơn vào hàng chờ Owner duyệt; người ghi nhận thanh toán không tự xác nhận được; hủy đơn nhả giữ hàng đúng số lượng.

---

### Tuần 7: nhân sự và hiệu suất
- Hồ sơ nhân sự, lịch sử trạng thái, phiên trực, nghỉ, chỉ tiêu và chỉ tiêu mẫu, định nghĩa chỉ số, job gom số hằng đêm, menu Đội ngũ, kèm cặp, trình bàn giao.
- **Nghiệm thu:** mọi chỉ số trên màn hình khớp với danh sách bản ghi mở ra khi bấm vào; telesale chỉ thấy chỉ số của mình và trung vị đội, không thấy tên người khác khi bảng xếp hạng đang tắt; ghi chú kèm cặp không hiện cho người được nhắc trừ khi được chia sẻ; chạy trình bàn giao chuyển hết lead, hẹn gọi lại, báo giá, đơn đang mở sang người nhận và người nghỉ không đăng nhập được nữa; sửa công thức một chỉ số rồi chạy lại cho 30 ngày cho ra số mới nhất quán.

---

## 16. Quyết định đã chốt và câu hỏi còn mở

### Đã chốt (10/2026)

| Chủ đề | Quyết định | Ảnh hưởng tới code |
|---|---|---|
| Tổng đài | Chưa có số | Chế độ gọi `external` trong tháng 1, adapter sẵn sàng cho tổng đài |
| Zalo OA, Facebook Page | Showroom có kênh riêng, tự đấu nối | Owner tự kết nối ở màn hình Tích hợp, cần tài liệu hướng dẫn |
| Hệ thống Đại Việt | Không có API | Sản phẩm, giá, tồn kho nhập tay hoặc CSV |
| Ca làm việc | Chưa sắp xếp | Lịch ca cấu hình được, seed gợi ý ở mục 7 |
| Tên miền | `daivietshowroomq4` | Cấu hình trên Vercel khi chốt đuôi |
| Danh mục, quy trình | Trước đây làm thủ công, đây là bản thí điểm | Seed danh mục mặc định ở mục 6, có nhập CSV dữ liệu cũ |
| Zalo cá nhân | Không tích hợp tự động | Mục 10.6; chuyển dần sang tài khoản nhân viên Zalo OA |
| Danh mục đấu nối | Gom vào sổ đăng ký, quản lý ở Cài đặt, Tích hợp | Mục 10.2, 10.3, 11.2 |
| Bán hàng | Sản phẩm, tồn kho, combo, chính sách, đơn hàng quản lý ngay trong CRM | Mục 8 |
| Nhân sự | Quản lý đội bán hàng và chỉ số hiệu suất ở menu Đội ngũ riêng; không làm lương, không lưu giấy tờ cá nhân | Mục 9; giai đoạn 1 kéo dài thành 7 tuần |
| Phạm vi khách | CRM phục vụ mọi khách, không riêng thị trường Hàn; thị trường là thuộc tính của khách do nhân viên xác nhận | Bảng `markets`, khung gọi theo thị trường (mục 1, 7) |
| Mục đích CDP và CRM | Hiểu vòng đời khách và việc tiếp theo cần làm để chuyển đổi, chăm sóc hậu bán, tái bán; quản lý hiệu suất | Mục 1.1, 1.2 |
| Khách thuộc ai | Khách là khách của showroom; chừa `organization_id` cho liên kết nhiều showroom sau này | Mục 1, 4 |
| Định danh khách | Nhiều định danh cho một khách, cho phép dùng chung số trong hộ | `contact_identities`, `contact_via_contact_id` |
| Đồng ý | Theo mục đích và kênh, ghi người cung cấp thông tin | `consents` |
| Giữ bất ngờ | Đặt ở lead, đơn kế thừa, chặn ở server | `leads.keep_surprise` |
| Giai đoạn lead | Từ `quoted` trở đi chỉ sinh từ báo giá và đơn | Mục 6 |
| Việc và duyệt | Một mô hình việc và một hàng chờ duyệt dùng chung | `tasks`, `task_rules`, `approvals`, `notifications` |
| Lead chờ khung gọi | Chưa giao cho tới đầu khung gọi của thị trường khách, không tính vào giới hạn N | Mục 7 |
| Nhận lead | Theo quyền `lead.receive`, không theo tên vai trò | Mục 5, 7 |
| MCP và AI | Tháng 2 MCP server bản chỉ đọc; tháng 3 trợ lý AI và tool ghi | Mục 10.7 |
| Khách đang hỏi (12/10) | Không phải ai nhắn hỏi cũng mua: tin Messenger, Zalo của người lạ không tự thành lead, telesale đang trực trả lời; Sale admin, Owner chuyển thành lead khi thấy tiềm năng. Form quảng cáo Facebook, nhập tay, nhập file vẫn thành lead ngay. Lead đã tự tạo từ tin nhắn mà chưa có báo giá, đơn được đưa về khách đang hỏi (xóa mềm, có sự kiện `lead_reverted`) | `conversations.assigned_to`, `qualify_conversation`, `assign_conversation` (migration `20261012000200_inquiries.sql`), mục 6, 7 |
| Lead và cơ hội (12/10) | Một menu **Lead**: lead đã có đủ giai đoạn tới đặt cọc, thắng nên lead chính là cơ hội. Bản thật ẩn menu Cơ hội và Hộ gia đình ở giai đoạn này (bản demo giữ nguyên); dữ liệu hộ vẫn giữ. Owner chốt thêm: trong menu Lead có thêm cách xem **Bảng theo giai đoạn** (Kanban) để theo dõi; kéo tay chỉ Mới → Đã liên hệ → Demo và Thất bại (cần lý do), từ báo giá trở đi tự sinh từ báo giá và đơn | `lib/nav.ts` (`demoOnly`), `/leads?layout=board`, `lib/leads/stages.ts`, `components/crm/views/lead-board.tsx` |
| AI tự trả lời (12/10) | AI trả lời trước tin Messenger, Zalo mọi lúc, bật tắt theo kênh; chỉ chuyển người khi khẩn cấp hoặc cần gọi (cộng sức khỏe, xin giảm giá, AI không biết); khách cần gọi tự thành lead; AI báo giá niêm yết và khuyến mãi đang chạy, không tự giảm | `ai_runs`, `ai_knowledge`, `conversations.ai_paused_*`, migration `20261012000300_ai_auto_reply.sql`, `lib/ai/`, Cài đặt, Trợ lý AI, mục 10.7 |
| Telegram | Nơi làm việc nội bộ của đội thay nhóm Zalo; không nhắn khách trên Telegram (khách vẫn qua Zalo OA, điện thoại). Việc gắn với khách, đơn phải về hồ sơ CRM | `telegram_bot` (mục 10.3), `docs/integrations/telegram_bot.md` |
| ChatGPT (12/10) | Trợ lý AI chạy bằng Claude hoặc ChatGPT; mỗi lúc một nhà cung cấp, chọn theo mô hình ở Cài đặt, Tích hợp (mặc định ChatGPT là GPT-6.1 Sol); chung kiến thức, luật chuyển người, giới hạn chi phí. OpenAI là bên thứ ba nhận tin khách đã che số; CRM gửi `store: false` | `lib/ai/provider.ts`, `lib/ai/openai.ts`, `lib/ai/models.ts`, khóa `ai_llm_openai_api_key`, `docs/integrations/ai_llm.md` |
| Messenger ngoài 24 giờ (13/10) | Để Page không bị Meta hạn chế: khách nhắn lần cuối quá 24 giờ thì CRM không gửi tin Messenger, kể cả nhân viên trả lời tay; giao diện cảnh báo, khóa ô soạn, nhắc gọi điện; sắp hết 24 giờ thì nhắc xin số hoặc mời sang Zalo OA. Owner bật lại trả lời tay (thẻ Human Agent, tới 7 ngày) ở Cài đặt, Tích hợp khi Meta đã duyệt. AI luôn chỉ nhắn trong 24 giờ | `queue_messenger_reply` (mã `window_24h`, migration `20261013000100_messenger_24h_only.sql`), `config.humanAgent` của `meta_messenger`, `docs/integrations/meta_messenger.md` |
| Telegram lệnh xem nhanh (13/10) | Owner chỉ dán token bot ở Cài đặt, Tích hợp; CRM tự đăng ký webhook, menu lệnh, mã bí mật. Bốn lệnh trả vào tin riêng theo quyền người hỏi: `/viec` việc trong ngày, `/lead` lead 3 ngày, `/giaohang` đơn giao trong 7 ngày, `/cskh` khách cần chăm sóc 3 ngày (nút mở thẳng hội thoại). Không có số điện thoại, nội dung tin của khách; tên khách chỉ ở mức Chi tiết, Đầy đủ. Đẩy tin chạy qua route CRM trên Vercel như Messenger | `lib/integrations/telegram_bot/commands.ts`, `/api/cron/telegram-outbound`, migration `20261013000200_telegram_outbound_vercel.sql`, `docs/integrations/telegram_bot.md` |
| Telegram mức Đầy đủ (14/10) | Sale nắm được ngay khách là ai: ở mức Đầy đủ, tin báo và bốn lệnh xem nhanh ghi họ tên đầy đủ, tên Facebook, tên Zalo và số điện thoại dạng che như trên CRM; kèm tóm tắt nhu cầu, liên hệ, đơn, chăm sóc. Số đầy đủ và nội dung tin của khách vẫn không gửi qua Telegram; người nhận của đơn Giữ bất ngờ không ghi số | `lib/integrations/telegram_bot/identity.ts`, `fullCustomer` (`lib/notify/events.ts`), `lib/integrations/telegram_bot/commands.ts`, `docs/integrations/telegram_bot.md` |
| Doanh số từng sale (15/10) | Mỗi người bán biết một đơn được tính bao nhiêu và tổng tháng so với chỉ tiêu. Tính khi khách cọc xong (hoặc đi thẳng Sẵn sàng giao), bằng tiền hàng sau giảm, không gồm phí giao, lắp; ghi cho người bán trên đơn vào tháng cọc; đơn đã tính bị hủy, trả hàng thì trừ vào tháng hủy. Owner đặt chỉ tiêu doanh số tháng từng người | Sổ chỉ thêm `sales_credits` (trigger trên `orders`), `targets`, `set_sales_target`, `sales_kpi_month`, `can_view_sales_of` (migration `20261015000100_sales_credits.sql`), `lib/sales/credits.ts`, `/team`, `/team/people/[id]`, `/team/targets`, thẻ Trang chủ, hồ sơ đơn, `docs/open-questions.md` #51 |
| Mời người dùng bằng link theo vị trí (19/10, thay cách 15/10) | Owner chỉ chọn vị trí (và ghi chú gửi cho ai), bấm Tạo link mời, gửi link riêng qua Zalo, Telegram; người được mời mở link, tự nhập họ tên, email, mật khẩu để tạo tài khoản của chính họ và vào làm ngay với quyền của vị trí. Mỗi link cho một người, dùng một lần, hết hạn 7 ngày, hủy được; database chỉ giữ mã băm. Máy đang đăng nhập tài khoản khác (Owner mở thử) thì không tạo tài khoản, phải đăng xuất trước. Nút "Tạo link vào CRM" vẫn dùng khi người dùng quên mật khẩu | Bảng `invite_links` (migration `20261019000100_invite_links.sql`), `createInviteLink`, `revokeInviteLink`, `issueLoginLink` (`app/(app)/settings/actions.ts`), `/join/[token]`, `lib/auth/invite-token.ts`, `docs/runbook.md` |
| Tin duyệt trên Telegram (19/10) | Tin chờ duyệt và kết quả duyệt ghi việc gì, số tiền, mã đơn và tên khách theo mức chi tiết của người nhận (Rút gọn chỉ có mã đơn), nút mở thẳng đơn | `approvalSubject` (`lib/integrations/telegram_bot/outbound.ts`, `lib/notify/events.ts`) |
| Landing page trên CRM (20/10) | Landing chạy ngay trên CRM ở `/lp/<đường-dẫn>`, quản lý ở Marketing, Landing page. Người làm nội dung chỉ làm HTML (hoặc dùng mẫu khai trương có sẵn); ghế, giá (hàm định giá, kênh online, gồm khuyến mãi đang chạy), quà, liên hệ lấy từ CRM lúc khách mở trang. Form khách gửi thành lead nguồn Landing page qua `ingest_lead` (chống trùng, chia người trực, SLA, Telegram che số), UTM giữ trong `source_detail`, đồng ý marketing chỉ khi khách tự tích; chặn máy bằng ô bẫy và giới hạn 5 lượt mỗi IP mỗi 10 phút. Trang chạy trong vùng cách ly (CSP sandbox) nên không đọc được phiên CRM. Giá giảm trên landing làm bằng chính sách khuyến mãi, không dùng bảng giá riêng. Owner tải logo, ảnh đầu trang riêng cho máy tính và điện thoại (có ảnh thì đầu trang chỉ còn ảnh tràn ngang và hai nút), ảnh quà; bấm thẻ ghế mở khung chi tiết với ảnh chính cùng tối đa 4 ảnh chi tiết, thông tin chi tiết, bảo hành. Giá công bố từng ghế (26/10) hiện gạch ngang kèm % giảm, chỉ để hiện, đơn vẫn tính theo bảng giá | Bảng `landing_pages`, `landing_lead_log`, `save_landing_page`, `save_landing_product`, cột landing trên `products` gồm `gallery`, `landing_detail`, `compare_price` (migration `20261020000100_landing_pages.sql`, `20261020000200_landing_product_detail.sql`, `20261026000100_landing_compare_price.sql`), `lib/landing/`, `app/lp/[slug]`, `app/api/lp/[slug]/lead`, `/landing-pages`, `docs/integrations/landing_page.md` |
| Bán hàng không quản lý kho (18/10) | Hàng xuất hết từ kho Đại Việt nên CRM không quản lý tồn kho: không chặn đơn khi hết hàng, không giữ hàng khi cọc, không phiếu kho, không xuất kho, bỏ hẳn serial (phiếu bảo hành mỗi chiếc một phiếu, không ghi serial). Màn Kho thành **Số lượng bán** theo tháng: đã cọc, tặng kèm, đã giao xong, hủy hoặc trả, đang chờ giao. Bảng kho cũ giữ dữ liệu, không còn trên giao diện; các quyền kho ẩn ở Phân quyền. Mục 8.3 không còn áp dụng | `order_blockers`, `advance_order`, `sales_units_month` (migration `20261018000100_simple_stock.sql`), `/inventory`, `components/crm/views/sales-units.tsx`, `retired` trong `lib/auth/permissions.ts`, `docs/open-questions.md` #52 |
| Quà tặng (18/10) | Quà nằm trong danh mục Quà tặng riêng (menu Sản phẩm, tab Quà tặng), không lẫn sản phẩm bán; Owner bổ sung thông tin quà dần. Lên đơn có dòng quà tặng kèm giá 0đ, chỉ chọn quà trong danh mục, không cần duyệt; combo, khuyến mãi chọn quà từ cùng danh mục | Sản phẩm `is_gift_only`, `/gifts`, `components/crm/views/gifts-live.tsx`, `gifts` trong `lib/sales/catalog-server.ts`, `isGift` của giỏ (`lib/sales/checkout.ts`, `priceQuote`), `docs/open-questions.md` #53 |
| Số điện thoại hiện đầy đủ (18/10) | Để quản lý dễ nhìn, kiểm tra: Owner, Sale admin (`contact.phone_reveal`) thấy ngay số đầy đủ của mọi khách trên hồ sơ lead, hồ sơ khách, Hội thoại, Lên đơn, hồ sơ đơn; telesale thấy ngay số của khách thuộc lead mình đang giữ, lead chuyển đi thì thấy lại bản che. Người nhận đang Giữ bất ngờ vẫn che. Telegram vẫn che. Owner mở thêm cho ai thì bật quyền ở Phân quyền | View `contact_identity_display` thêm cột `display`, `is_full`; `private.phone_visible_ctx` (migration `20261018000200_phone_display.sql`), `supabase/tests/phone_display.test.sql` |
| Xóa đơn (05/11) | Owner xóa đơn nhập sai, chạy thử ở danh sách đơn (cột Xóa), bắt buộc ghi lý do. Xóa mềm: đơn biến mất khỏi danh sách, hồ sơ đơn, doanh số mọi tháng (khác Hủy đơn: hủy là việc thật, trừ vào tháng hủy), số lượng bán, hồ sơ khách; việc đang mở của đơn bị hủy, đề xuất đang chờ hết hạn, khoản chưa xác nhận bị từ chối, phiếu bảo hành bị vô hiệu; giai đoạn lead không tự đổi. Sổ doanh số vẫn chỉ thêm. Cùng ngày đã dọn hẳn dữ liệu chạy thử tháng 10 (8 đơn, 7 báo giá, 5 lead và khách demo; hội thoại Messenger giữ lại, nối sang hồ sơ khách mới) | Quyền `order.delete`, `delete_order`, `private.order_live`, chính sách xem thanh toán, bảo hành, giao lắp, sổ doanh số và `sales_kpi_month` bỏ đơn đã xóa (migration `20261105000100_order_delete.sql`), `deleteOrder` (`app/(app)/orders/actions.ts`), `components/crm/views/orders-live.tsx`, `supabase/tests/order_delete.test.sql` |
| Báo cáo làm lại (06/11) | Bỏ hết số mô phỏng của bản mẫu (quý IV, phễu, mục tiêu tháng, cơ cấu sản phẩm) ở bản thật; màn Báo cáo để trống chờ làm lại từ đầu trên dữ liệu thật, chỉ trỏ sang doanh số từng người (Đội ngũ) và Số lượng bán. Bản demo tĩnh giữ màn mô phỏng | `components/crm/views/reports-live.tsx`, `app/(app)/reports/page.tsx`, `/reports` trong `LIVE_SCREENS` (`lib/nav.ts`) |
| Danh sách lead chia trang (01/12) | Danh sách lead không giới hạn số lead (trước đây chỉ hiện 200 lead đầu): mỗi trang 20 lead, có Trước, Sau và số trang; trang nằm trên URL (`?page=`), đổi bộ lọc thì về trang 1, trang vượt quá thì hiện trang cuối. Nhập file vẫn tối đa 1.000 dòng mỗi tệp | `lib/leads/paging.ts`, `app/(app)/leads/page.tsx` (đếm tổng rồi đọc đúng 20 dòng), `Pager` trong `components/crm/views/lead-list.tsx` |
| Thanh số nhanh cuối màn (01/12) | Hẹn gọi lại hôm nay, Lead chưa phân, Quá hạn hiện to, dễ đọc: chữ 15px, số đậm, thanh cao đúng 44px đã chừa dưới trang; điện thoại chia đều bề ngang, chữ xuống hai dòng để thấy đủ các số | `.c-ushort`, `.c-util` trong `app/crm.css`, `components/crm/shell.tsx` |
| KOL, KOC chạy thật, phần cốt lõi (09/12) | Bỏ dữ liệu mô phỏng ở bản thật, Owner thêm mới từ đầu: danh sách và hồ sơ KOL, KOC (tên, loại, khán giả theo thị trường, kênh, người theo dõi, mã giới thiệu, người phụ trách, trạng thái, ghi chú), thêm, sửa, xóa theo `marketing.manage`. Khách nhắc mã khi gọi, nhắn tin thì người sửa được lead ghi mã ở hồ sơ lead; lead giữ nguồn gốc, cột Lead, Đơn đã cọc, Doanh số của từng KOL, KOC tính từ dữ liệu thật (đơn từ khi cọc, tiền hàng sau giảm, bỏ đơn đã xóa). Booking, lịch đăng, hợp đồng, thanh toán, hiệu quả hoàn vốn làm đợt sau; bản demo giữ màn mô phỏng | Bảng `creators`, `creator_channels`, cột `leads.creator_id`, `save_creator`, `delete_creator`, `set_lead_creator`, `creator_stats` (migration `20261209000100_creators.sql`), `lib/koc/live.ts`, `components/crm/koc/live-list.tsx`, `live-profile.tsx`, `/kol` trong `LIVE_SCREENS`, `supabase/tests/creators.test.sql`, `docs/open-questions.md` #35 |
| Khách chạy dữ liệu thật (12/10) | Vòng đời khách tính tự động từ lead, đơn, việc bảo hành, đồng ý, thời gian không tương tác (Ngủ đông sau số ngày ở Cài đặt, Bán hàng, mặc định 180); người bán đơn xem được khách của đơn; hồ sơ 360 sửa thông tin, đồng ý, Ngừng liên hệ, ngày quan trọng, mở lead tái bán, trích xuất dữ liệu (`lead.export`) | `refresh_customer_lifecycle`, view `customer_list`, `set_consent`, `open_customer_lead`, `export_contact_data` (migration `20261012000400_customers_live.sql`), `lib/cdp/lifecycle.ts`, `docs/open-questions.md` #48 |

### Còn mở

1. Đuôi tên miền (`.vn`, `.com.vn` hay `.com`) và tên miền phụ cho CRM, ví dụ `crm.daivietshowroomq4.vn`.
2. Địa chỉ email gửi lời mời và đặt lại mật khẩu (cần cấu hình SMTP riêng cho Supabase Auth, không dùng SMTP mặc định khi chạy thật).
3. Dữ liệu thủ công trước đây đang nằm ở đâu (Google Sheets, Excel, danh bạ Zalo cá nhân) để làm file mẫu nhập cho khớp.
4. Thời điểm dự kiến có số tổng đài, để xếp adapter thật vào tháng 2 hay tháng 3.
5. Showroom đang dùng Pancake cho những kênh nào, để đặt chế độ trả lời từng kênh.
6. Facebook Page, Zalo OA, TikTok Business đứng tên pháp nhân nào; thủ tục xác minh doanh nghiệp phụ thuộc vào câu trả lời này.
7. Danh sách SKU, giá, tồn hiện tại và chính sách đang áp dụng (bảo hành, đặt cọc, giao lắp theo vùng, khuyến mãi) để làm dữ liệu khởi tạo tuần 5.
8. Hàng nhập về showroom theo quy trình nào (Đại Việt giao kèm phiếu gì, ai ký nhận), và showroom có tự giữ kho hay chỉ trưng bày, giao thẳng từ kho Đại Việt.
9. Có công bố bảng xếp hạng có tên cho cả đội telesale không (mặc định tắt, chỉ quản lý thấy).
10. Chỉ tiêu tháng đầu của từng telesale, để nhập làm dữ liệu khởi tạo tuần 7.
11. Các đề xuất rà soát chưa duyệt (quyền, bán hàng, chi tiết nhỏ) ghi ở `docs/open-questions.md`.
