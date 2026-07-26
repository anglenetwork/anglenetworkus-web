import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_PROVIDERS = new Set(["google"] as const);

type AllowedProvider = "google";

export async function POST(req: Request) {
  let body: {
    provider?: unknown;
    redirectTo?: unknown;
  } | null = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const provider =
    typeof body?.provider === "string"
      ? (body.provider.trim().toLowerCase() as AllowedProvider)
      : null;
  const redirectTo =
    typeof body?.redirectTo === "string" ? body.redirectTo.trim() : "";

  if (!provider || !ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.json(
      { error: "Unsupported provider" },
      { status: 400 },
    );
  }

  if (!redirectTo) {
    return NextResponse.json({ error: "Missing redirectTo" }, { status: 400 });
  }

  let redirectUrl: URL;
  try {
    redirectUrl = new URL(redirectTo);
  } catch {
    return NextResponse.json({ error: "Invalid redirectTo" }, { status: 400 });
  }

  const requestOrigin = new URL(req.url).origin;
  if (redirectUrl.origin !== requestOrigin) {
    return NextResponse.json(
      { error: "redirectTo must match this site" },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (!data.url) {
    return NextResponse.json(
      { error: "OAuth provider did not return a URL" },
      { status: 500 },
    );
  }

  return NextResponse.json({ url: data.url }, { status: 200 });
}
