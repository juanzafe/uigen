import { describe, test, expect, vi, beforeEach } from "vitest";

// Mock server-only (throws in client environments)
vi.mock("server-only", () => ({}));

// Mock next/headers cookies()
const mockCookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};
vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve(mockCookieStore)),
}));

// Mock jose — jsdom's Uint8Array causes realm issues with jose internals
const VALID_TOKEN = "mocked.jwt.token";
const VALID_PAYLOAD = { userId: "user-1", email: "user@example.com" };

const mockSign = vi.fn().mockResolvedValue(VALID_TOKEN);
const mockSignJWT = vi.fn().mockImplementation(() => ({
  setProtectedHeader: vi.fn().mockReturnThis(),
  setExpirationTime: vi.fn().mockReturnThis(),
  setIssuedAt: vi.fn().mockReturnThis(),
  sign: mockSign,
}));
const mockJwtVerify = vi.fn();

vi.mock("jose", () => ({
  SignJWT: function (...args: unknown[]) {
    return mockSignJWT(...args);
  },
  jwtVerify: (...args: unknown[]) => mockJwtVerify(...args),
}));

import {
  createSession,
  getSession,
  deleteSession,
  verifySession,
} from "@/lib/auth";

beforeEach(() => {
  vi.clearAllMocks();
  mockSign.mockResolvedValue(VALID_TOKEN);
  mockJwtVerify.mockResolvedValue({ payload: VALID_PAYLOAD });
});

// ─── createSession ──────────────────────────────────────────────

describe("createSession", () => {
  test("creates a JWT with the correct claims and sets a cookie", async () => {
    await createSession("user-1", "user@example.com");

    // SignJWT was called with the session payload
    expect(mockSignJWT).toHaveBeenCalledTimes(1);
    const jwtPayload = mockSignJWT.mock.calls[0][0];
    expect(jwtPayload.userId).toBe("user-1");
    expect(jwtPayload.email).toBe("user@example.com");
    expect(jwtPayload.expiresAt).toBeInstanceOf(Date);

    // Cookie was set with the signed token
    expect(mockCookieStore.set).toHaveBeenCalledTimes(1);
    const [cookieName, token, options] = mockCookieStore.set.mock.calls[0];
    expect(cookieName).toBe("auth-token");
    expect(token).toBe(VALID_TOKEN);

    // Cookie options
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
    expect(options.path).toBe("/");
    expect(options.expires).toBeInstanceOf(Date);
  });

  test("sets secure flag to false outside production", async () => {
    await createSession("user-1", "a@b.com");
    const options = mockCookieStore.set.mock.calls[0][2];
    expect(options.secure).toBe(false);
  });

  test("sets expiration to 7 days in the future", async () => {
    const before = Date.now();
    await createSession("user-1", "a@b.com");
    const after = Date.now();

    const options = mockCookieStore.set.mock.calls[0][2];
    const expires = (options.expires as Date).getTime();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    expect(expires).toBeGreaterThanOrEqual(before + sevenDays);
    expect(expires).toBeLessThanOrEqual(after + sevenDays);
  });
});

// ─── getSession ─────────────────────────────────────────────────

describe("getSession", () => {
  test("returns session payload for a valid token", async () => {
    mockCookieStore.get.mockReturnValue({ value: VALID_TOKEN });
    mockJwtVerify.mockResolvedValue({
      payload: { userId: "user-2", email: "two@example.com" },
    });

    const session = await getSession();

    expect(session).not.toBeNull();
    expect(session!.userId).toBe("user-2");
    expect(session!.email).toBe("two@example.com");
    expect(mockJwtVerify).toHaveBeenCalledWith(VALID_TOKEN, expect.anything());
  });

  test("returns null when no cookie exists", async () => {
    mockCookieStore.get.mockReturnValue(undefined);

    const session = await getSession();
    expect(session).toBeNull();
    expect(mockJwtVerify).not.toHaveBeenCalled();
  });

  test("returns null for an invalid token", async () => {
    mockCookieStore.get.mockReturnValue({ value: "garbage.token.value" });
    mockJwtVerify.mockRejectedValue(new Error("JWSInvalid"));

    const session = await getSession();
    expect(session).toBeNull();
  });

  test("returns null when jwtVerify throws (e.g. wrong secret or expired)", async () => {
    mockCookieStore.get.mockReturnValue({ value: "some-token" });
    mockJwtVerify.mockRejectedValue(new Error("JWTExpired"));

    const session = await getSession();
    expect(session).toBeNull();
  });
});

// ─── deleteSession ──────────────────────────────────────────────

describe("deleteSession", () => {
  test("deletes the auth-token cookie", async () => {
    await deleteSession();

    expect(mockCookieStore.delete).toHaveBeenCalledTimes(1);
    expect(mockCookieStore.delete).toHaveBeenCalledWith("auth-token");
  });
});

// ─── verifySession ──────────────────────────────────────────────

describe("verifySession", () => {
  function fakeRequest(token?: string) {
    return {
      cookies: {
        get: vi.fn((name: string) =>
          name === "auth-token" && token ? { value: token } : undefined
        ),
      },
    } as unknown as import("next/server").NextRequest;
  }

  test("returns session payload for a valid request token", async () => {
    mockJwtVerify.mockResolvedValue({
      payload: { userId: "user-3", email: "three@example.com" },
    });
    const req = fakeRequest(VALID_TOKEN);

    const session = await verifySession(req);

    expect(session).not.toBeNull();
    expect(session!.userId).toBe("user-3");
    expect(session!.email).toBe("three@example.com");
    expect(mockJwtVerify).toHaveBeenCalledWith(VALID_TOKEN, expect.anything());
  });

  test("returns null when request has no auth cookie", async () => {
    const req = fakeRequest();

    const session = await verifySession(req);
    expect(session).toBeNull();
    expect(mockJwtVerify).not.toHaveBeenCalled();
  });

  test("returns null for an invalid token in request", async () => {
    mockJwtVerify.mockRejectedValue(new Error("JWSInvalid"));
    const req = fakeRequest("not-a-jwt");

    const session = await verifySession(req);
    expect(session).toBeNull();
  });

  test("returns null when jwtVerify throws (e.g. wrong secret)", async () => {
    mockJwtVerify.mockRejectedValue(new Error("JWSSignatureVerificationFailed"));
    const req = fakeRequest("bad-token");

    const session = await verifySession(req);
    expect(session).toBeNull();
  });
});
