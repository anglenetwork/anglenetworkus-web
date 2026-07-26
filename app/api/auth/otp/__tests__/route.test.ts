import { beforeEach, describe, expect, it, vi } from "vitest";

const { signInWithOtpMock, createSupabaseServerClientMock } = vi.hoisted(
  () => ({
    signInWithOtpMock: vi.fn(),
    createSupabaseServerClientMock: vi.fn(),
  }),
);

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

import { POST } from "../route";

describe("POST /api/auth/otp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createSupabaseServerClientMock.mockResolvedValue({
      auth: { signInWithOtp: signInWithOtpMock },
    });
    signInWithOtpMock.mockResolvedValue({ error: null });
  });

  it("rejects invalid JSON", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/otp", {
        method: "POST",
        body: "not-json",
      }),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: "Invalid JSON body" });
    expect(signInWithOtpMock).not.toHaveBeenCalled();
  });

  it("rejects invalid email", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "nope",
          emailRedirectTo: "http://localhost/auth/callback",
        }),
      }),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: "Please enter a valid email address",
    });
  });

  it("rejects off-origin redirect URLs", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "user@example.com",
          emailRedirectTo: "https://evil.example/phish",
        }),
      }),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: "emailRedirectTo must match this site",
    });
    expect(signInWithOtpMock).not.toHaveBeenCalled();
  });

  it("sends a magic link for a valid same-origin request", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "User@Example.com",
          emailRedirectTo: "http://localhost/auth/callback?next=/myprofile",
        }),
      }),
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ ok: true });
    expect(signInWithOtpMock).toHaveBeenCalledWith({
      email: "user@example.com",
      options: {
        emailRedirectTo: "http://localhost/auth/callback?next=/myprofile",
      },
    });
  });

  it("surfaces Supabase errors", async () => {
    signInWithOtpMock.mockResolvedValue({
      error: { message: "rate limited" },
    });

    const res = await POST(
      new Request("http://localhost/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "user@example.com",
          emailRedirectTo: "http://localhost/auth/callback",
        }),
      }),
    );

    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: "rate limited" });
  });
});
