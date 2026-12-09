import { describe, expect, it } from "vitest";

import { clampPage, LEAD_PAGE_SIZE, pageCount, pageItems } from "@/lib/leads/paging";

describe("chia trang danh sách lead", () => {
  it("20 lead một trang, không có lead vẫn là 1 trang", () => {
    expect(LEAD_PAGE_SIZE).toBe(20);
    expect(pageCount(0)).toBe(1);
    expect(pageCount(20)).toBe(1);
    expect(pageCount(21)).toBe(2);
    expect(pageCount(1005)).toBe(51);
  });

  it("trang trên URL sai hoặc vượt quá thì về trang hợp lệ gần nhất", () => {
    expect(clampPage(undefined, 5)).toBe(1);
    expect(clampPage("", 5)).toBe(1);
    expect(clampPage("abc", 5)).toBe(1);
    expect(clampPage("-3", 5)).toBe(1);
    expect(clampPage("2.7", 5)).toBe(2);
    expect(clampPage("9", 5)).toBe(5);
    expect(clampPage(3, 5)).toBe(3);
  });

  it("ô số trang: đầu, cuối, trang đang xem và hai trang hai bên", () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(1, 3)).toEqual([1, 2, 3]);
    expect(pageItems(6, 12)).toEqual([1, "gap", 4, 5, 6, 7, 8, "gap", 12]);
    expect(pageItems(1, 12)).toEqual([1, 2, 3, "gap", 12]);
    expect(pageItems(12, 12)).toEqual([1, "gap", 10, 11, 12]);
    // Chỉ thiếu một trang thì hiện luôn trang đó thay cho dấu ba chấm.
    expect(pageItems(5, 12)).toEqual([1, 2, 3, 4, 5, 6, 7, "gap", 12]);
  });
});
