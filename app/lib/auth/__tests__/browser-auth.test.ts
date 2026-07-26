import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchBrowserAuthSession,
  notifyBrowserAuthChange,
  requestGoogleOAuth,
  requestMagicLink,
  subscribeBrowserAuth,
} from "../browser-auth";

describe("browser-auth", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the session endpoint", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          authenticated: true,
          user: { id: "user-1", email: "a@example.com" },
        }),
        { status: 200 },
      ),
    );

    await expect(fetchBrowserAuthSession()).resolves.toEqual({
      authenticated: true,
      user: { id: "user-1", email: "a@example.com" },
    });
    expect(fetch).toHaveBeenCalledWith("/api/auth/session", {
      credentials: "same-origin",
      cache: "no-store",
    });
  });

  it("posts magic-link requests to the otp route", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    await expect(
      requestMagicLink({
        email: "a@example.com",
        emailRedirectTo: "http://localhost/auth/callback",
      }),
    ).resolves.toEqual({ error: null });

    expect(fetch).toHaveBeenCalledWith("/api/auth/otp", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "a@example.com",
        emailRedirectTo: "http://localhost/auth/callback",
      }),
    });
  });

  it("returns the API error body when magic-link requests fail", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ error: "Rate limited" }), { status: 400 }),
    );

    await expect(
      requestMagicLink({
        email: "a@example.com",
        emailRedirectTo: "http://localhost/auth/callback",
      }),
    ).resolves.toEqual({ error: "Rate limited" });
  });

  it("returns oauth redirect urls from the oauth route", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({ url: "https://accounts.google.com/auth" }),
        { status: 200 },
      ),
    );

    await expect(
      requestGoogleOAuth({
        redirectTo: "http://localhost/auth/callback",
      }),
    ).resolves.toEqual({
      error: null,
      url: "https://accounts.google.com/auth",
    });
  });

  it("returns the API error body when oauth requests fail", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ error: "Provider unavailable" }), {
        status: 502,
      }),
    );

    await expect(
      requestGoogleOAuth({
        redirectTo: "http://localhost/auth/callback",
      }),
    ).resolves.toEqual({
      error: "Provider unavailable",
      url: null,
    });
  });

  it("notifies subscribers on focus and custom auth events", async () => {
    vi.mocked(fetch).mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            authenticated: true,
            user: { id: "user-1", email: null },
          }),
          { status: 200 },
        ),
    );

    const listener = vi.fn();
    const unsubscribe = subscribeBrowserAuth(listener);

    await vi.waitFor(() => {
      expect(listener).toHaveBeenCalledWith({ id: "user-1", email: null });
    });

    listener.mockClear();
    notifyBrowserAuthChange();

    await vi.waitFor(() => {
      expect(listener).toHaveBeenCalledWith({ id: "user-1", email: null });
    });

    unsubscribe();
  });
});
