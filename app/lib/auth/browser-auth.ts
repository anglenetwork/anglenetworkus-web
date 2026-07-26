"use client";

export type BrowserAuthUser = {
  id: string;
  email: string | null;
};

export type BrowserAuthSession = {
  authenticated: boolean;
  user: BrowserAuthUser | null;
};

const AUTH_CHANGE_EVENT = "browser-auth-change";

export async function fetchBrowserAuthSession(): Promise<BrowserAuthSession> {
  const res = await fetch("/api/auth/session", {
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!res.ok) {
    return { authenticated: false, user: null };
  }

  const body = (await res.json()) as BrowserAuthSession;
  return {
    authenticated: Boolean(body.authenticated),
    user: body.user
      ? { id: body.user.id, email: body.user.email ?? null }
      : null,
  };
}

export async function requestMagicLink(input: {
  email: string;
  emailRedirectTo: string;
}): Promise<{ error: string | null }> {
  const res = await fetch("/api/auth/otp", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    return { error: body?.error ?? "Unable to send magic link." };
  }

  return { error: null };
}

export async function requestGoogleOAuth(input: {
  redirectTo: string;
}): Promise<{ error: string | null; url: string | null }> {
  const res = await fetch("/api/auth/oauth", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "google", ...input }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    return {
      error: body?.error ?? "Unable to start Google sign-in.",
      url: null,
    };
  }

  const body = (await res.json().catch(() => null)) as {
    url?: string;
  } | null;

  return { error: null, url: body?.url ?? null };
}

export function notifyBrowserAuthChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

/**
 * Session updates without shipping Supabase Auth into the browser:
 * initial fetch, focus/visibility refresh, and same-tab custom events.
 */
export function subscribeBrowserAuth(
  listener: (user: BrowserAuthUser | null) => void,
): () => void {
  let cancelled = false;

  const emit = async () => {
    const session = await fetchBrowserAuthSession();
    if (!cancelled) listener(session.user);
  };

  void emit();

  const onFocus = () => {
    void emit();
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") void emit();
  };
  const onAuthChange = () => {
    void emit();
  };

  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);

  return () => {
    cancelled = true;
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
  };
}
