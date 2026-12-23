import { expect, test, type Page } from "@playwright/test";

// KOL, KOC (bản demo, lib/koc): danh sách và lọc, hồ sơ, booking đi trọn từ đề xuất tới thanh toán, booking vượt
// hạn mức chờ Owner duyệt, thêm người mới, quyền theo vai trò.

async function as(page: Page, role: "owner" | "sale_admin" | "telesale" | "marketing", path: string) {
  await page.goto("login/");
  await page.evaluate((r) => localStorage.setItem("dv_demo_role", r), role);
  await page.goto(path);
}
const toast = (page: Page) => page.getByRole("status").last();

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== "laptop", "Luồng dài chạy trên laptop");
});

test("danh sách lọc theo khán giả, hồ sơ có lead theo mã và tiền còn phải trả", async ({ page }) => {
  await as(page, "owner", "home/");
  // KOL, KOC nằm trong menu Marketing (10/10/2026).
  await page.getByRole("navigation", { name: "Ứng dụng" }).getByRole("link", { name: "Marketing" }).click();
  await page.getByRole("navigation", { name: "Marketing" }).getByRole("link", { name: "KOL, KOC" }).click();
  const list = page.getByRole("region", { name: "Danh sách KOL, KOC" });
  await expect(list.getByRole("link", { name: "Vợ chồng Ansan" })).toBeVisible();

  await page.getByLabel("Khán giả").selectOption({ label: "Trong nước" });
  await expect(list.getByRole("link", { name: "Vợ chồng Ansan" })).toHaveCount(0);
  await expect(list.getByRole("link", { name: "Mẹ Hiền Review" })).toBeVisible();
  await page.getByLabel("Khán giả").selectOption({ label: "Mọi khán giả" });

  await list.getByRole("link", { name: "Vợ chồng Ansan" }).click();
  await expect(page.getByRole("heading", { name: "Vợ chồng Ansan" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Lead và đơn có mã giới thiệu" })).toContainText("9 lead");
  // Phí 6tr đã trả, còn hoa hồng 3% trên 3 đơn hoàn tất.
  const pay = page.getByRole("region", { name: "Thanh toán cho KOL, KOC" });
  await expect(pay).toContainText("6.291.000đ");
  // Tiền đã trả hiện đủ số đồng, không rút gọn thành "6tr".
  await expect(pay.locator("li").filter({ hasText: "Phí booking" })).toContainText("6.000.000đ");
  // Số điện thoại che, Owner bấm Hiện số mới thấy.
  const contact = page.getByRole("region", { name: "Liên hệ" });
  await expect(contact).toContainText("+82 10••••7731");
  await contact.getByRole("button", { name: "Hiện số" }).click();
  await expect(contact).toContainText("+821055517731");
});

test("lọc theo người phụ trách, giữ khi chuyển tab Booking, Lịch đăng, Hiệu quả", async ({ page }) => {
  await as(page, "owner", "kol/");
  const list = page.getByRole("region", { name: "Danh sách KOL, KOC" });
  const owner = page.getByLabel("Người phụ trách");
  await expect(owner.locator("option")).toHaveText([
    "Mọi người phụ trách",
    "Hà Owner (tôi), 2 người",
    "Minh Sale admin, 6 người",
  ]);
  await owner.selectOption({ label: "Hà Owner (tôi), 2 người" });
  await expect(list).toContainText("2 người do Hà Owner phụ trách");
  await expect(list.getByRole("link", { name: "Mẹ Hiền Review" })).toBeVisible();
  await expect(list.getByRole("link", { name: "Vợ chồng Ansan" })).toHaveCount(0);

  const tabs = page.getByRole("navigation", { name: "KOL, KOC" });
  await tabs.getByRole("link", { name: "Booking" }).click();
  await expect(page.getByLabel("Người phụ trách")).toHaveValue("11111111-1111-4111-8111-000000000001");
  await page.getByRole("button", { name: "Tất cả" }).click();
  const bookings = page.getByRole("region", { name: "Danh sách booking" });
  await expect(bookings).toContainText("Mẹ Hiền Review");
  await expect(bookings).not.toContainText("Vợ chồng Ansan");

  await tabs.getByRole("link", { name: "Hiệu quả" }).click();
  const perf = page.getByRole("region", { name: "Hiệu quả từng người" });
  await expect(perf).not.toContainText("Vợ chồng Ansan");
  await page.getByLabel("Người phụ trách").selectOption({ label: "Mọi người phụ trách" });
  await expect(perf.getByRole("link", { name: "Vợ chồng Ansan" })).toBeVisible();
});

test("booking đi trọn từ đề xuất tới thanh toán", async ({ page }) => {
  await as(page, "owner", "kol/bookings/");
  await page.getByRole("button", { name: "Đặt booking" }).click();
  const form = page.getByRole("form", { name: "Đặt booking" });
  await form.getByLabel("KOL, KOC").selectOption({ label: "Bảo Trâm sống khỏe" });
  await form.getByLabel("Chiến dịch").fill("Thử luồng booking");
  await form.getByLabel("Chi phí (triệu)").fill("2");
  await form.getByRole("button", { name: "Gối massage cổ" }).click();
  await expect(form).toContainText("chốt được ngay");
  await form.getByRole("button", { name: "Đề xuất booking" }).click();
  await expect(toast(page)).toContainText("Đã đề xuất booking Thử luồng booking");

  await page.getByRole("button", { name: "Mở booking Thử luồng booking" }).click();
  const panel = page.getByRole("region", { name: "Chi tiết booking Thử luồng booking" });
  await panel.getByRole("button", { name: "Chốt booking" }).click();
  await expect(panel.getByRole("listitem").filter({ hasText: "Đã chốt" })).toHaveAttribute(
    "aria-current",
    "step",
  );

  // Chưa ghi hàng mẫu thì không sang bước gửi mẫu.
  await expect(panel.getByRole("button", { name: "Ghi đã gửi hàng mẫu" })).toHaveCount(0);
  await expect(panel).toContainText("Chưa ghi hàng mẫu đã gửi");
  await panel.getByLabel("Số serial (nếu có)").fill("GC-0001");
  await panel.getByRole("button", { name: "Ghi gửi hàng mẫu" }).click();
  await panel.getByRole("button", { name: "Ghi đã gửi hàng mẫu" }).click();
  await panel.getByRole("button", { name: "Duyệt kịch bản" }).click();

  // Dán link bài kèm lượt xem rồi ghi đã đăng, nghiệm thu.
  await panel.getByLabel("Link bài").fill("https://www.tiktok.com/@baotramsongkhoe/video/1");
  await panel.getByLabel("Lượt xem").fill("12000");
  await panel.getByRole("button", { name: "Lưu bài đã đăng" }).click();
  await panel.getByRole("button", { name: "Ghi bài đã đăng" }).click();
  await panel.getByRole("button", { name: "Nghiệm thu" }).click();

  // Chưa trả đủ phí thì chưa ghi đã thanh toán.
  await expect(panel).toContainText("Mới ghi trả 0đ");
  await panel.getByLabel("Mã giao dịch, nội dung chuyển khoản").fill("CK THU BOOKING");
  await panel.getByRole("button", { name: "Ghi tiền đã trả" }).click();
  await expect(toast(page)).toContainText("Đã ghi trả 2.000.000đ");
  await panel.getByRole("button", { name: "Ghi đã thanh toán" }).click();
  await expect(toast(page)).toContainText("Thử luồng booking: Đã thanh toán");
  // Booking đã xong rời bộ lọc Đang chạy, nằm ở Đã xong.
  // Dòng đang mở vẫn mở khi đổi bộ lọc.
  await page.getByRole("button", { name: "Đã xong, đã hủy" }).click();
  await expect(panel.getByRole("listitem").filter({ hasText: "Đã thanh toán" })).toHaveAttribute(
    "aria-current",
    "step",
  );
});

test("booking vượt hạn mức chờ Owner duyệt ngân sách", async ({ page }) => {
  await as(page, "sale_admin", "kol/bookings/");
  await page.getByRole("button", { name: "Mở booking Ra mắt DV-X9 cho người Việt tại Hàn" }).click();
  const panel = page.getByRole("region", { name: "Chi tiết booking Ra mắt DV-X9 cho người Việt tại Hàn" });
  await expect(panel).toContainText("Đang chờ Owner duyệt ngân sách.");
  await expect(panel.getByRole("button", { name: "Duyệt ngân sách và chốt" })).toHaveCount(0);

  await as(page, "owner", "kol/bookings/");
  await page.getByRole("button", { name: "Mở booking Ra mắt DV-X9 cho người Việt tại Hàn" }).click();
  const ownerPanel = page.getByRole("region", {
    name: "Chi tiết booking Ra mắt DV-X9 cho người Việt tại Hàn",
  });
  await ownerPanel.getByRole("button", { name: "Duyệt ngân sách và chốt" }).click();
  await expect(toast(page)).toContainText("Đã chốt");
  await expect(ownerPanel).toContainText("Hà Owner");
});

test("thêm KOC mới rồi mở hồ sơ; không đặt booking cho người đang tạm dừng", async ({ page }) => {
  await as(page, "marketing", "kol/");
  await page.getByRole("button", { name: "Thêm KOL, KOC" }).click();
  const form = page.getByRole("form", { name: "Thêm KOL, KOC" });
  await form.getByLabel("Tên hiển thị").fill("Hồng Incheon");
  await form.getByLabel("Khán giả chính").selectOption({ label: "Người Việt tại Hàn" });
  await form.getByLabel("Tài khoản").fill("@hongincheon");
  await form.getByLabel("Người theo dõi").fill("15000");
  await expect(form.getByLabel("Mã giới thiệu")).toHaveValue("HONGINCH");
  await form.getByRole("button", { name: "Lưu KOL, KOC" }).click();
  await expect(page.getByRole("heading", { name: "Hồng Incheon" })).toBeVisible();
  await expect(page.getByText("Micro (10–50 nghìn)")).toBeVisible();

  await page.goto("kol/koc-lam/");
  await expect(page.getByRole("heading", { name: "Lâm Đi Làm Ở Hàn" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Đặt booking" })).toHaveCount(0);
});

test("tải tệp hợp đồng lên hồ sơ, gỡ tệp; tạo hợp đồng cho người chưa có", async ({ page }) => {
  await as(page, "marketing", "kol/koc-hanh/");
  const files = page.getByRole("group", { name: "Tệp hợp đồng" });
  await expect(files).toContainText("hop-dong-chi-hanh.pdf");
  await files.getByLabel("Loại tệp").selectOption({ label: "Phụ lục" });
  await files.getByLabel("Chọn tệp hợp đồng").setInputFiles({
    name: "phu-luc-chi-hanh.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 phu luc"),
  });
  await expect(page.getByRole("status").last()).toContainText("Đã tải lên phu-luc-chi-hanh.pdf");
  await expect(files.getByRole("link", { name: "phu-luc-chi-hanh.pdf", exact: true })).toBeVisible();
  await expect(files).toContainText("Phụ lục, PDF");

  // Tệp không đúng loại bị chặn.
  await files.getByLabel("Chọn tệp hợp đồng").setInputFiles({
    name: "anh.gif",
    mimeType: "image/gif",
    buffer: Buffer.from("GIF89a"),
  });
  await expect(page.getByRole("status").last()).toContainText("Chỉ nhận tệp PDF");

  await files.getByRole("button", { name: "Gỡ phu-luc-chi-hanh.pdf" }).click();
  await files.getByRole("button", { name: "Gỡ tệp" }).click();
  await expect(files.getByRole("link", { name: "phu-luc-chi-hanh.pdf", exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Dòng hoạt động" })).toContainText(
    "Gỡ tệp hợp đồng phu-luc-chi-hanh.pdf",
  );

  // Người chưa có hợp đồng: tạo hợp đồng rồi mới tải tệp.
  await page.goto("kol/kol-seoul/");
  await page.getByRole("button", { name: "Tạo hợp đồng" }).click();
  const form = page.getByRole("form", { name: "Tạo hợp đồng" });
  await form.getByLabel("Số hợp đồng").fill("HĐ-KOL-2610-01");
  await form.getByRole("button", { name: "Lưu hợp đồng" }).click();
  await expect(page.getByRole("status").last()).toContainText("Đã tạo hợp đồng");
  await page
    .getByRole("group", { name: "Tệp hợp đồng" })
    .getByLabel("Chọn tệp hợp đồng")
    .setInputFiles({
      name: "hop-dong-seoul.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4"),
    });
  await expect(page.getByRole("link", { name: "hop-dong-seoul.pdf", exact: true })).toBeVisible();
});

test("chưa có hợp đồng: tải file Word ngay ở thẻ, điền hoa hồng rồi lưu", async ({ page }) => {
  await as(page, "marketing", "kol/koc-ngoc/");
  const card = page.getByRole("region", { name: "Bảng giá và hợp đồng" });
  await expect(card).toContainText("Chưa ký hợp đồng.");
  // Máy chưa cài Word báo loại tệp trống: nhận theo đuôi tệp.
  await card.getByLabel("Chọn file hợp đồng").setInputFiles({
    name: "hop-dong-ngoc.docx",
    mimeType: "",
    buffer: Buffer.from("PK word"),
  });
  const form = card.getByRole("form", { name: "Tạo hợp đồng" });
  await expect(form.getByRole("group", { name: "File hợp đồng" })).toContainText("hop-dong-ngoc.docx");
  await expect(form.getByRole("group", { name: "File hợp đồng" })).toContainText("Hợp đồng chính, Word");
  await expect(form.getByLabel("Trạng thái")).toHaveValue("signed");
  await form.getByLabel("Số hợp đồng").fill("HĐ-KOC-2612-07");
  await form.getByLabel("Hoa hồng (%)").fill("4");
  await form.getByRole("button", { name: "Lưu hợp đồng và tải file" }).click();

  const files = card.getByRole("group", { name: "Tệp hợp đồng" });
  await expect(files.getByRole("link", { name: "hop-dong-ngoc.docx", exact: true })).toBeVisible();
  await expect(files).toContainText("Hợp đồng chính, Word");
  await expect(card).toContainText("4%");

  // Tệp sai loại bị chặn ngay khi chọn.
  await page.goto("kol/kol-seoul/");
  await page
    .getByRole("region", { name: "Bảng giá và hợp đồng" })
    .getByLabel("Chọn file hợp đồng")
    .setInputFiles({ name: "anh.gif", mimeType: "image/gif", buffer: Buffer.from("GIF89a") });
  await expect(toast(page)).toContainText("Chỉ nhận tệp PDF, Word");
  await expect(page.getByRole("form", { name: "Tạo hợp đồng" })).toHaveCount(0);
});

test("sửa thông tin, link kênh bấm mở tab mới, ghi đơn nhập tay", async ({ page }) => {
  await as(page, "marketing", "kol/koc-ngoc/");
  const channels = page.getByRole("region", { name: "Kênh mạng xã hội" });
  await expect(channels.getByRole("link", { name: "@ngocgiadinhnho" }).first()).toHaveAttribute(
    "target",
    "_blank",
  );

  await page.getByRole("button", { name: "Sửa thông tin" }).click();
  const form = page.getByRole("form", { name: "Sửa thông tin KOL, KOC" });
  await form.getByLabel("Tên thật").fill("Nguyễn Thị Ngọc");
  await form.getByLabel(/^Ghi chú/).fill("Bài mẫu: https://www.tiktok.com/@ngocgiadinhnho/video/1");
  await form.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(toast(page)).toContainText("Đã lưu thông tin");
  const contact = page.getByRole("region", { name: "Liên hệ" });
  await expect(contact).toContainText("Nguyễn Thị Ngọc");
  await expect(contact.getByRole("link", { name: /video\/1$/ })).toHaveAttribute("target", "_blank");

  const sec = page.getByRole("region", { name: "Lead và đơn có mã giới thiệu" });
  await sec.getByRole("button", { name: "Ghi đơn nhập tay" }).click();
  const order = sec.getByRole("form", { name: "Ghi đơn nhập tay" });
  await order.getByLabel("Khách (tên gọi, không ghi số)").fill("Anh Tùng 0901234567");
  await order.getByLabel("Giá bán (đồng, đã gồm VAT)").fill("35590000");
  // Chưa có hợp đồng nên hoa hồng để trống, người ghi tự nhập.
  await expect(order.getByLabel("Hoa hồng (%)")).toHaveValue("");
  await order.getByLabel("Hoa hồng (%)").fill("10");
  await expect(order).toContainText("10% × 32.953.704đ = 3.295.370đ");
  await order.getByRole("button", { name: "Lưu đơn" }).click();
  await expect(toast(page)).toContainText("Không ghi số điện thoại");
  await order.getByLabel("Khách (tên gọi, không ghi số)").fill("Anh Tùng, Thủ Đức");
  await order.getByRole("button", { name: "Lưu đơn" }).click();
  await expect(toast(page)).toContainText("Đã ghi đơn");
  await expect(sec).toContainText("Anh Tùng, Thủ Đức");
  await expect(sec).toContainText("35.590.000");
  await expect(sec.getByRole("rowgroup", { name: "Tháng 10/2026" })).toContainText("KOL nhận 3.295.370đ");
  // Ghi chú, nguồn, cách tính nằm trong phần chi tiết, bấm tên khách mới hiện.
  await sec.getByRole("button", { name: "Anh Tùng, Thủ Đức" }).click();
  await expect(sec.getByRole("group", { name: "Chi tiết đơn Anh Tùng, Thủ Đức" })).toContainText(
    "10% × 32.953.704đ (giá trước VAT 8%) = 3.295.370đ",
  );
  await expect(page.getByRole("region", { name: "Dòng hoạt động" })).toContainText(
    "Ghi đơn nhập tay: Anh Tùng, Thủ Đức, Chốt đơn, 35.590.000đ, hoa hồng 10% trên giá trước VAT 8%",
  );
});

test("telesale không thấy menu Marketing, KOL, KOC", async ({ page }) => {
  await as(page, "telesale", "home/");
  const nav = page.getByRole("navigation", { name: "Ứng dụng" });
  await expect(nav.getByRole("link", { name: "KOL, KOC" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Marketing" })).toHaveCount(0);
  await page.goto("kol/");
  await expect(page.getByRole("heading", { name: "Chưa được cấp quyền" })).toBeVisible();
});

test("link riêng cho KOL tự theo dõi đơn, hoa hồng", async ({ page, context }) => {
  await as(page, "owner", "kol/koc-hanh/");
  const card = page.getByRole("region", { name: "Link tự theo dõi" });
  await expect(card).toContainText("không cần đăng nhập");
  await card.getByRole("button", { name: "Tạo link" }).click();
  await expect(toast(page)).toContainText("Đã tạo link");
  const link = card.getByRole("textbox", { name: "Link riêng của Chị Hạnh Daegu" });
  await expect(link).toHaveValue(/\/DAIVIETCRM\/k\/demo-koc-hanh-1/);
  await expect(card.getByRole("link", { name: "Mở thử" })).toHaveAttribute("target", "_blank");
  await card.getByRole("button", { name: "Tạo link mới" }).click();
  await card.getByRole("button", { name: "Tạo link mới" }).click();
  await expect(link).toHaveValue(/demo-koc-hanh-2/);
  await card.getByRole("button", { name: "Thu hồi" }).click();
  await card.getByRole("button", { name: "Thu hồi link" }).click();
  await expect(card).toContainText("Link cũ đã thu hồi ngày");
  await expect(page.getByRole("region", { name: "Dòng hoạt động" })).toContainText("Thu hồi link theo dõi");

  // Trang của KOL: mở không cần đăng nhập, xem theo tháng, không có ghi chú nội bộ.
  await page.goto("kol/koc-ansan/");
  const href = await page
    .getByRole("region", { name: "Link tự theo dõi" })
    .getByRole("link", { name: "Mở thử" })
    .getAttribute("href");
  const kol = await context.newPage();
  await kol.goto(href!);
  await expect(kol.getByRole("heading", { name: "Xin chào Vợ chồng Ansan" })).toBeVisible();
  await expect(kol.getByRole("region", { name: "Hoa hồng tháng 10/2026" })).toContainText("0đ");
  await kol.getByLabel("Xem theo").selectOption({ label: "Tháng 09/2026" });
  const tiles = kol.getByRole("region", { name: "Hoa hồng tháng 09/2026" });
  await expect(tiles).toContainText("6.291.000đ");
  await expect(tiles).toContainText("3 đơn chốt");
  await expect(tiles).toContainText("1.497.000đ");
  await expect(kol.getByRole("region", { name: "Đơn có mã giới thiệu" })).toContainText("3% × 79.900.000đ");
  await expect(kol.getByRole("region", { name: "Thanh toán" })).toContainText("6.291.000đ");
  await expect(kol.locator("body")).not.toContainText("+8210");
});
