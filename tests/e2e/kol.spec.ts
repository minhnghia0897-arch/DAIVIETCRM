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
