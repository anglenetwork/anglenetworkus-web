import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  let body: { email?: unknown; emailRedirectTo?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const emailRedirectTo =
    typeof body?.emailRedirectTo === "string"
      ? body.emailRedirectTo.trim()
      : "";

  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address" },
      { status: 400 },
    );
  }

  if (!emailRedirectTo) {
    return NextResponse.json(
      { error: "Missing emailRedirectTo" },
      { status: 400 },
    );
  }

  let redirectUrl: URL;
  try {
    redirectUrl = new URL(emailRedirectTo);
  } catch {
    return NextResponse.json(
      { error: "Invalid emailRedirectTo" },
      { status: 400 },
    );
  }

  const requestOrigin = new URL(req.url).origin;
  if (redirectUrl.origin !== requestOrigin) {
    return NextResponse.json(
      { error: "emailRedirectTo must match this site" },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
