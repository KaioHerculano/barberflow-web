import { describe, expect, it } from "vitest";
import {
  sanitizeNextPath,
  slugifyCompanyName,
} from "@/features/auth/lib/redirect";

describe("sanitizeNextPath", () => {
  it("allows safe internal relative paths with query and hash", () => {
    expect(sanitizeNextPath("/profile")).toBe("/profile");
    expect(sanitizeNextPath("/fenix/book?service=1&barber=2#confirm")).toBe(
      "/fenix/book?service=1&barber=2#confirm",
    );
  });

  it("blocks open redirect payloads and falls back safely", () => {
    expect(sanitizeNextPath("https://evil.com/phish")).toBe("/profile");
    expect(sanitizeNextPath("http://localhost:3000/profile")).toBe("/profile");
    expect(sanitizeNextPath("//evil.com")).toBe("/profile");
    expect(sanitizeNextPath("/\\evil.com")).toBe("/profile");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/profile");
    expect(sanitizeNextPath("   ")).toBe("/profile");
    expect(sanitizeNextPath(undefined)).toBe("/profile");
    expect(sanitizeNextPath(null, "/")).toBe("/");
  });
});

describe("slugifyCompanyName", () => {
  it("normalizes accents, spaces and punctuation into a valid slug", () => {
    expect(slugifyCompanyName("Barbearia Fênix Prime!")).toBe(
      "barbearia-fenix-prime",
    );
    expect(slugifyCompanyName("  Corte & Navalha 24h  ")).toBe(
      "corte-navalha-24h",
    );
  });
});
