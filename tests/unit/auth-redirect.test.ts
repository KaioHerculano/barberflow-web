import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import {
  sanitizeNextPath,
  slugifyCompanyName,
} from "@/features/auth/lib/redirect";
import { middleware } from "@/middleware";
import { ACCESS_COOKIE_NAME } from "@/shared/auth/cookies";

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

describe("middleware guest/protected redirects", () => {
  function makeReq(path: string, hasAccessCookie: boolean) {
    const req = new NextRequest(`http://localhost:3000${path}`);
    if (hasAccessCookie) {
      req.cookies.set(ACCESS_COOKIE_NAME, "valid-access-jwt");
    }
    return req;
  }

  it("redirects authenticated users from /login and /register/* to /profile or safe ?next=", () => {
    const loginRes = middleware(makeReq("/login", true));
    expect(loginRes.status).toBe(307);
    expect(loginRes.headers.get("location")).toBe(
      "http://localhost:3000/profile",
    );

    const loginNextRes = middleware(makeReq("/login?next=/fenix/book", true));
    expect(loginNextRes.headers.get("location")).toBe(
      "http://localhost:3000/fenix/book",
    );

    const loginEvilRes = middleware(
      makeReq("/login?next=https://evil.com", true),
    );
    expect(loginEvilRes.headers.get("location")).toBe(
      "http://localhost:3000/profile",
    );

    const regCustRes = middleware(makeReq("/register/customer", true));
    expect(regCustRes.headers.get("location")).toBe(
      "http://localhost:3000/profile",
    );

    const regOwnerRes = middleware(makeReq("/register/owner", true));
    expect(regOwnerRes.headers.get("location")).toBe(
      "http://localhost:3000/profile",
    );
  });

  it("allows unauthenticated users on /login and redirects them from /profile", () => {
    const loginRes = middleware(makeReq("/login", false));
    expect(loginRes.status).toBe(200);

    const profileRes = middleware(makeReq("/profile", false));
    expect(profileRes.status).toBe(307);
    expect(profileRes.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fprofile",
    );
  });
});
