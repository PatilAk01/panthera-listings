import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_HOURS, createSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { fieldErrors, loginSchema } from "@/lib/validation";

// POST /api/admin/login  { username, password }
export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const { username, password } = parsed.data;
  const validUser = username === process.env.ADMIN_USERNAME;
  const validPassword = verifyPassword(password, process.env.ADMIN_PASSWORD_HASH ?? "");
  if (!validUser || !validPassword) {
    // Same message for both, so we don't reveal which part was wrong.
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(username), {
    httpOnly: true, // JavaScript in the page cannot read it
    secure: process.env.NODE_ENV === "production", // HTTPS only on the live site
    sameSite: "lax", // not sent on cross-site POSTs (basic CSRF protection)
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
  return res;
}
