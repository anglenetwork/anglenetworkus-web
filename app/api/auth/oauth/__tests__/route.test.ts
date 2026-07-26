import { beforeEach, describe, expect, it, vi } from "vitest";

const { signInWithOAuthMock, createSupabaseServerClientMock } = vi.hoisted(
  () => ({
    signInWithOAuthMock: vi.fn(),
    createSupabaseServerClientMock: vi.fn(),
  }),
);

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

import { POST } from "../route";

describe("POST /api/auth/oauth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createSupabaseServerClientMock.mockResolvedValue({
      auth: { signInWithOAuth: signInWithOAuthMock },
    });
    signInWithOAuthMock.mockResolvedValue({
      data: { url: "https://accounts.google.com/o/oauth2/v2/auth?x=1" },
      error: null,
    });
  });

  it("rejects unsupported providers", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "github",
          redirectTo: "http://localhost/auth/callback",
        }),
      }),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: "Unsupported provider",
    });
    expect(signInWithOAuthMock).not.toHaveBeenCalled();
  });

  it("rejects off-origin redirect URLs", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          redirectTo: "https://evil.example/callback",
        }),
      }),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: "redirectTo must match this site",
    });
  });

  it("returns the OAuth URL and skips browser redirect", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          redirectTo:
            "http://localhost/auth/callback?next=/myprofile/profile-details&post_login=1",
        }),
      }),
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      url: "https://accounts.google.com/o/oauth2/v2/auth?x=1",
    });
    expect(signInWithOAuthMock).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo:
          "http://localhost/auth/callback?next=/myprofile/profile-details&post_login=1",
        skipBrowserRedirect: true,
      },
    });
  });

  it("surfaces missing OAuth URL as a server error", async () => {
    signInWithOAuthMock.mockResolvedValue({
      data: { url: null },
      error: null,
    });

    const res = await POST(
      new Request("http://localhost/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          redirectTo: "http://localhost/auth/callback",
        }),
      }),
    );

    expect(res.status).toBe(500);
    await expect(res.json()).resolves.toEqual({
      error: "OAuth provider did not return a URL",
    });
  });
});
