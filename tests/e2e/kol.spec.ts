import { expect, test, type Page } from "@playwright/test";

import { USERS, login } from "./helpers";

// KOL, KOC bản thật (migration 20261209000100_koc_live.sql): không còn dữ liệu mô phỏng, thêm mới lưu vào database,
// người phụ trách chọn trong nhân sự của showroom (supabase/seed.sql), đổi được người phụ trách, xóa hồ sơ thêm nhầm.

test.describe.configure({ mode: "serial" });

const SUFFIX = Math.random().toString(36).slice(2, 8).toUpperCase();
const NAME = `KOC thử ${SUFFIX}`;

// Marketing đăng nhập thì vào thẳng Tổng quan Marketing.
async function loginMarketing(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(USERS.marketing);
  await page.getByLabel("Mật khẩu").fill("matkhau-dev-123");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/marketing$/);
}

test("không còn KOL, KOC mô phỏng; người phụ trách là nhân sự của showroom", async ({ page }) => {
  await loginMarketing(page);
  await page.goto("/kol");
  await expect(page.getByRole("heading", { name: "KOL, KOC", exact: true })).toBeVisible();
  await expect(page.getByText("Vợ chồng Ansan")).toHaveCount(0);
  await expect(page.getByText("Dữ liệu mô phỏng")).toHaveCount(0);

  await page.getByRole("button", { name: "Thêm KOL, KOC" }).click();
  const form = page.getByRole("form", { name: "Thêm KOL, KOC" });
  const owner = form.getByLabel("Người phụ trách");
  await expect(owner.locator("option")).toContainText(["Hà Owner", "Lan Marketing", "Thảo"]);
  await form.getByLabel("Tên hiển thị").fill(NAME);
  await form.getByLabel("Tài khoản").fill("@koc.thu");
  await form.getByLabel("Mã giới thiệu").fill(`T${SUFFIX}`);
  await form.getByLabel("Số điện thoại").fill("0912 345 678");
  await owner.selectOption({ label: "Thảo" });
  await form.getByRole("button", { name: "Lưu KOL, KOC" }).click();
  await expect(page.getByRole("status")).toContainText(`Đã thêm ${NAME}`);
  await expect(page.getByRole("heading", { name: NAME })).toBeVisible();

  // Tải lại vẫn còn: đã lưu vào database, không phải dữ liệu trong trình duyệt.
  await page.reload();
  await expect(page.getByRole("heading", { name: NAME })).toBeVisible();
  await expect(page.getByLabel("Đổi người phụ trách")).toHaveValue(/.+/);
  await expect(page.getByLabel("Đổi người phụ trách").locator("option:checked")).toHaveText("Thảo");
  // Marketing không có quyền xem số đầy đủ: chỉ thấy bản che.
  await expect(page.getByRole("region", { name: "Liên hệ" })).toContainText("091•••678");
});

test("đổi người phụ trách, lưu lại sau khi tải lại", async ({ page }) => {
  await loginMarketing(page);
  await page.goto("/kol");
  await page.getByRole("link", { name: NAME }).click();
  await page.getByLabel("Đổi người phụ trách").selectOption({ label: "An" });
  await expect(page.getByRole("status")).toContainText("Đã giao cho An phụ trách");
  await page.reload();
  await expect(page.getByLabel("Đổi người phụ trách").locator("option:checked")).toHaveText("An");
  await expect(page.getByRole("region", { name: "Dòng hoạt động" })).toContainText("Đổi người phụ trách");
});

test("lọc theo người phụ trách, giữ khi chuyển tab", async ({ page }) => {
  await loginMarketing(page);
  await page.goto("/kol");
  const list = page.getByRole("region", { name: "Danh sách KOL, KOC" });
  const owner = page.getByLabel("Người phụ trách");
  const an = await owner.locator("option", { hasText: /^An, \d+ người$/ }).getAttribute("value");
  expect(an).toBeTruthy();
  await owner.selectOption(an!);
  await expect(list).toContainText("do An phụ trách");
  await expect(list.getByRole("link", { name: NAME })).toBeVisible();
  await page.getByRole("navigation", { name: "KOL, KOC" }).getByRole("link", { name: "Lịch đăng" }).click();
  await expect(page.getByLabel("Người phụ trách")).toHaveValue(an!);
});

test("chưa có hợp đồng: tải file Word lên ngay, lưu ở kho tệp riêng tư", async ({ page }) => {
  await loginMarketing(page);
  await page.goto("/kol");
  await page.getByRole("link", { name: NAME }).click();
  const card = page.getByRole("region", { name: "Bảng giá và hợp đồng" });
  const file = `hop-dong-${SUFFIX}.doc`;
  // Word .doc cũ, máy báo loại tệp trống: CRM nhận theo đuôi tệp.
  await card.getByLabel("Chọn file hợp đồng").setInputFiles({
    name: file,
    mimeType: "",
    buffer: Buffer.from("word cu"),
  });
  const form = card.getByRole("form", { name: "Tạo hợp đồng" });
  await expect(form.getByRole("group", { name: "File hợp đồng" })).toContainText(file);
  await form.getByLabel("Số hợp đồng").fill(`HĐ-KOC-${SUFFIX}`);
  await form.getByLabel("Hoa hồng (%)").fill("5");
  await form.getByRole("button", { name: "Lưu hợp đồng và tải file" }).click();

  const files = card.getByRole("group", { name: "Tệp hợp đồng" });
  await expect(files.getByRole("button", { name: file, exact: true })).toBeVisible();
  await expect(files).toContainText("Hợp đồng chính, Word");
  // Tải lại vẫn còn: hợp đồng và tệp đã lưu ở server.
  await page.reload();
  await expect(files.getByRole("button", { name: file, exact: true })).toBeVisible();
  await expect(card).toContainText("5%");
});

test("sửa thông tin: thêm kênh có link, ghi chú có link mở tab mới, giữ số cũ", async ({ page }) => {
  await loginMarketing(page);
  await page.goto("/kol");
  await page.getByRole("link", { name: NAME }).click();
  await page.getByRole("button", { name: "Sửa thông tin" }).click();
  const form = page.getByRole("form", { name: "Sửa thông tin KOL, KOC" });
  await form.getByRole("button", { name: "Thêm kênh" }).click();
  await form.getByLabel("Tài khoản").nth(1).fill("Tún Ghế Massage");
  await form.getByLabel("Link kênh").nth(1).fill("https://www.facebook.com/tunghe");
  await form.getByLabel("Người theo dõi").nth(1).fill("1.200");
  await form.getByLabel("Quản lý, agency (trống nếu làm trực tiếp)").fill("Công ty A");
  await form
    .getByLabel(/^Ghi chú/)
    .fill("Video: https://www.tiktok.com/@tunghemassage/video/7721900000000000000.");
  await form.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(page.getByRole("status")).toContainText("Đã lưu thông tin");

  await page.reload();
  const channels = page.getByRole("region", { name: "Kênh mạng xã hội" });
  // Tên tài khoản @… thì CRM tự tạo link; kênh có link riêng thì dùng link đó. Đều mở tab mới.
  const tiktok = channels.getByRole("link", { name: "@koc.thu" });
  await expect(tiktok).toHaveAttribute("href", "https://www.tiktok.com/@koc.thu");
  await expect(tiktok).toHaveAttribute("target", "_blank");
  await expect(channels.getByRole("link", { name: "Tún Ghế Massage" })).toHaveAttribute(
    "href",
    "https://www.facebook.com/tunghe",
  );
  const contact = page.getByRole("region", { name: "Liên hệ" });
  const video = contact.getByRole("link", { name: /tiktok\.com\/@tunghemassage\/video/ });
  await expect(video).toHaveAttribute(
    "href",
    "https://www.tiktok.com/@tunghemassage/video/7721900000000000000",
  );
  await expect(video).toHaveAttribute("target", "_blank");
  await expect(contact).toContainText("Công ty A");
  // Marketing không xem được số nên không sửa số: số cũ vẫn giữ.
  await expect(contact).toContainText("091•••678");
  await expect(page.getByRole("region", { name: "Dòng hoạt động" })).toContainText(
    "Sửa thông tin: kênh, quản lý, agency, ghi chú",
  );
});

test("ghi đơn nhập tay: tiền KOL nhận = hoa hồng × giá trước VAT, cọc rồi chốt, xóa đơn", async ({
  page,
}) => {
  await loginMarketing(page);
  await page.goto("/kol");
  await page.getByRole("link", { name: NAME }).click();
  const sec = page.getByRole("region", { name: "Lead và đơn có mã giới thiệu" });
  await sec.getByRole("button", { name: "Ghi đơn nhập tay" }).click();
  const form = sec.getByRole("form", { name: "Ghi đơn nhập tay" });
  await form.getByLabel("Khách (tên gọi, không ghi số)").fill("Chị Lan, Quận 7");
  await form.getByLabel("Mã đơn (nếu có)").fill(`Q4-2612-${SUFFIX}`);
  await form.getByLabel("Giai đoạn").selectOption({ label: "Đã đặt cọc" });
  await form.getByLabel("Giá bán (đồng, đã gồm VAT)").fill("35590000");
  await expect(form.getByLabel("Giá bán (đồng, đã gồm VAT)")).toHaveValue("35.590.000");
  // VAT mặc định 8%, hoa hồng gợi ý theo hợp đồng 5%; sửa tay thành 10%.
  await expect(form.getByLabel("VAT (%)")).toHaveValue("8");
  await expect(form.getByLabel("Hoa hồng (%)")).toHaveValue("5");
  await form.getByLabel("Hoa hồng (%)").fill("10");
  await expect(form).toContainText("35.590.000đ ÷ 1,08 = 32.953.704đ");
  await expect(form).toContainText("10% × 32.953.704đ = 3.295.370đ");
  await form.getByRole("button", { name: "Lưu đơn" }).click();
  await expect(page.getByRole("status")).toContainText("Đã ghi đơn");

  await page.reload();
  // Đơn gom theo tháng ghi nhận: tháng mới nhất mở sẵn, mỗi đơn một dòng gọn.
  const month = sec.getByRole("rowgroup", { name: /^Tháng \d{2}\/\d{4}$/ });
  await expect(month.getByRole("button", { name: /^Tháng / })).toHaveAttribute("aria-expanded", "true");
  await expect(month).toContainText("1 đơn, 0 đã chốt");
  await expect(month).toContainText("Đã đặt cọc");
  await expect(month).toContainText("Khi chốt");
  const row = sec.getByRole("button", { name: "Chị Lan, Quận 7" });
  await row.click();
  const detail = sec.getByRole("group", { name: "Chi tiết đơn Chị Lan, Quận 7" });
  await expect(detail).toContainText("Mã giới thiệu, nhập tay");
  await expect(detail).toContainText("10% × 32.953.704đ (giá trước VAT 8%) = tính khi Chốt đơn");
  await sec.getByRole("button", { name: "Sửa đơn Chị Lan, Quận 7" }).click();
  const edit = sec.getByRole("form", { name: "Sửa đơn Chị Lan, Quận 7" });
  await edit.getByLabel("Giai đoạn").selectOption({ label: "Chốt đơn" });
  await edit.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Đã sửa đơn nhập tay");
  await page.reload();
  await expect(month).toContainText("1 đơn, 1 đã chốt");
  await expect(month).toContainText("Chốt đơn");
  await expect(month).toContainText("Trước VAT 32.953.704đ");
  await expect(month).toContainText("KOL nhận 3.295.370đ");
  await expect(page.getByText("Đơn hoàn tất", { exact: true }).locator("..")).toContainText("1");

  await row.click();
  await sec.getByRole("button", { name: "Xóa đơn Chị Lan, Quận 7" }).click();
  await sec.getByRole("button", { name: "Xóa đơn", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Đã xóa đơn nhập tay");
  await page.reload();
  await expect(sec).toContainText("Chưa có lead, đơn nào");
});

test("Owner thấy số đầy đủ; xóa hồ sơ thêm nhầm", async ({ page }) => {
  await login(page, USERS.owner);
  await page.goto("/kol");
  await page.getByRole("link", { name: NAME }).click();
  await page.getByRole("region", { name: "Liên hệ" }).getByRole("button", { name: "Hiện số" }).click();
  await expect(page.getByRole("region", { name: "Liên hệ" })).toContainText("+84912345678");

  await page.getByRole("button", { name: "Xóa hồ sơ" }).click();
  await page
    .getByRole("region", { name: "Xóa hồ sơ thêm nhầm" })
    .getByRole("button", { name: "Xóa hồ sơ" })
    .click();
  await expect(page.getByRole("status")).toContainText(`Đã xóa hồ sơ ${NAME}`);
  await expect(page).toHaveURL(/\/kol$/);
  await page.reload();
  await expect(page.getByRole("link", { name: NAME })).toHaveCount(0);
});
