import { expect, test } from "@playwright/test";

import { USERS, login } from "./helpers";

// KOL, KOC chạy dữ liệu thật (migration 20261209000100_creators.sql): marketing thêm người kèm mã giới thiệu, telesale
// ghi mã khách nhắc lên lead mình giữ, số lead hiện ở danh sách KOL, KOC; xóa thì nhả mã.

const THAO_LEAD = "33333333-3333-4333-8333-000000000001";

test("thêm KOL, KOC, ghi mã giới thiệu lên lead rồi xóa", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "laptop", "Ghi vào database, chỉ chạy một lần");
  test.setTimeout(90_000);
  const tag = String(Date.now()).slice(-6);
  const name = `Hằng Ansan ${tag}`;
  const code = `HANG${tag}`;

  // Marketing thêm KOL, KOC
  const mkt = await browser.newPage();
  await login(mkt, USERS.marketing);
  await mkt.goto("/kol");
  await expect(mkt.getByRole("heading", { name: "KOL, KOC", exact: true })).toBeVisible();
  await expect(mkt.getByText("Dữ liệu mô phỏng")).toHaveCount(0);
  await mkt.getByRole("button", { name: "Thêm KOL, KOC" }).click();
  const form = mkt.getByRole("form", { name: "Thêm KOL, KOC" });
  await form.getByLabel("Tên hiển thị").fill(name);
  await form.getByLabel("Loại").selectOption("koc");
  await form.getByLabel("Trạng thái").selectOption("active");
  await form.getByLabel("Khán giả chính").selectOption("KR");
  await form.getByLabel("Mã giới thiệu").fill(code.toLowerCase());
  await form.getByLabel("Tài khoản kênh 1").fill("@hang.ansan");
  await form.getByLabel("Người theo dõi kênh 1").fill("48,2k");
  await form.getByRole("button", { name: "Lưu KOL, KOC" }).click();
  await expect(mkt).toHaveURL(/\/kol\/[0-9a-f-]{36}$/);
  await expect(mkt.getByRole("heading", { name, exact: true })).toBeVisible();
  await expect(mkt.getByRole("region", { name: "Thông tin", exact: true })).toContainText(code);
  await expect(mkt.getByRole("region", { name: "Kênh", exact: true })).toContainText("48,2 nghìn");
  // Marketing không xem lead: chỉ thấy số gộp, không thấy tên khách.
  await expect(mkt.getByRole("region", { name: "Lead từ mã giới thiệu" })).toContainText(
    "chưa có quyền xem lead",
  );
  const profileUrl = mkt.url();

  // Thảo ghi mã khách nhắc lên lead mình giữ
  const thao = await browser.newPage();
  await login(thao, USERS.thao);
  await thao.goto(`/leads/${THAO_LEAD}`);
  // Lead có thể đã mang mã của lần chạy trước (nút Đổi mã).
  await thao.getByRole("button", { name: /^(Ghi|Đổi) mã$/ }).click();
  await thao.getByLabel("Mã giới thiệu KOL, KOC").fill("KHONGCO1");
  await thao.getByRole("button", { name: "Lưu mã" }).click();
  await expect(thao.getByText("Chưa có KOL, KOC nào dùng mã KHONGCO1")).toBeVisible();
  await thao.getByLabel("Mã giới thiệu KOL, KOC").fill(code.toLowerCase());
  await thao.getByRole("button", { name: "Lưu mã" }).click();
  await expect(thao.getByText(`${name} (mã ${code})`)).toBeVisible();
  await expect(thao.getByText(`Ghi mã giới thiệu KOL, KOC ${code}`)).toBeVisible();

  // Danh sách KOL, KOC đếm lead
  await mkt.goto("/kol");
  const row = mkt.getByRole("row").filter({ hasText: name });
  await expect(row).toContainText("Hàn Quốc");
  await expect(row.getByRole("cell").nth(6)).toHaveText(/^1/);

  // Xóa: biến mất khỏi danh sách, lead không còn hiện KOL, KOC
  await mkt.goto(profileUrl);
  await mkt.getByRole("button", { name: "Xóa", exact: true }).click();
  await mkt.getByRole("button", { name: "Xóa khỏi danh sách" }).click();
  await expect(mkt).toHaveURL(/\/kol$/);
  await expect(mkt.getByRole("row").filter({ hasText: name })).toHaveCount(0);
  await thao.reload();
  await expect(thao.getByText(`${name} (mã ${code})`)).toHaveCount(0);
  await expect(thao.getByText("KOL, KOC giới thiệu: chưa có")).toBeVisible();
});

test("telesale không vào được khu KOL, KOC; lead của người khác không ghi mã được", async ({ page }) => {
  await login(page, USERS.an);
  await page.goto("/kol");
  await expect(page.getByRole("heading", { name: "Chưa được cấp quyền" })).toBeVisible();
  await page.goto(`/leads/${THAO_LEAD}`);
  await expect(page.getByRole("button", { name: /^(Ghi|Đổi) mã$/ })).toHaveCount(0);
});
