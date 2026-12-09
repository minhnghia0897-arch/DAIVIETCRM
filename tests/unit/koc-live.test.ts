import { describe, expect, it } from "vitest";

import { creatorInputSchema, parseFollowers, parseTopics } from "@/lib/koc/live";
import { suggestCode } from "@/lib/koc/logic";

// KOL, KOC thật: đọc số người theo dõi nhập tay, chủ đề, mã giới thiệu gợi ý và kiểm tra đầu vào trước khi lưu.

describe("parseFollowers", () => {
  it("hiểu số có dấu chấm, phẩy và đơn vị", () => {
    expect(parseFollowers("12.500")).toBe(12_500);
    expect(parseFollowers("12,5k")).toBe(12_500);
    expect(parseFollowers("48,2 nghìn")).toBe(48_200);
    expect(parseFollowers("1.2tr")).toBe(1_200_000);
    expect(parseFollowers("3m")).toBe(3_000_000);
    expect(parseFollowers("")).toBe(0);
    expect(parseFollowers("khoảng 5 nghìn")).toBe(0);
  });
});

describe("parseTopics", () => {
  it("tách theo dấu phẩy, bỏ trống và trùng", () => {
    expect(parseTopics("Sức khỏe bố mẹ, , đời sống Hàn, sức khỏe bố mẹ")).toEqual([
      "Sức khỏe bố mẹ",
      "đời sống Hàn",
    ]);
  });
});

describe("suggestCode", () => {
  it("tên quá ngắn vẫn cho mã đủ 3 ký tự", () => {
    expect(suggestCode("An", new Set())).toBe("ANKOC");
    expect(suggestCode("Đạt", new Set(["DAT"]))).toBe("DAT2");
  });
});

describe("creatorInputSchema", () => {
  const base = { name: "Hằng Ansan", kind: "koc", status: "active", code: "hang01" } as const;
  it("đưa mã về chữ in hoa, khán giả trống thành chưa rõ", () => {
    const r = creatorInputSchema.parse({ ...base, audience: "" });
    expect(r.code).toBe("HANG01");
    expect(r.audience).toBeNull();
  });
  it("chặn mã sai dạng và đường dẫn kênh không phải http", () => {
    expect(creatorInputSchema.safeParse({ ...base, code: "A!" }).success).toBe(false);
    expect(
      creatorInputSchema.safeParse({
        ...base,
        channels: [{ platform: "tiktok", handle: "@hang", url: "javascript:alert(1)", followers: 0 }],
      }).success,
    ).toBe(false);
  });
});
