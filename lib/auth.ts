import { SignJWT, jwtVerify } from "jose";

// Session = a signed JWT in an httpOnly cookie. This file uses only `jose`,
// so it also runs in middleware (edge runtime).
export const SESSION_COOKIE = "admin_session";
export const SESSION_HOURS = 8;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(value);
}

export async function createSession(username: string): Promise<string> {
  return new SignJWT({ sub: username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret());
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false; // bad signature, expired or malformed
  }
}
