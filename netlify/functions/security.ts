import type { Context } from "@netlify/functions";
import { SignJWT, jwtVerify } from "jose";
const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32)
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(s);
};
const cookieName = "rh_owner_session";
export async function issueSession(email: string) {
  return new SignJWT({ email, role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
}
export function cookie(token: string, maxAge = 28800) {
  return `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
export async function requireOwner(context: Context) {
  const raw = context.cookies.get(cookieName);
  if (!raw)
    throw Object.assign(new Error("Authentication required"), {
      statusCode: 401,
    });
  try {
    const { payload } = await jwtVerify(raw, secret());
    if (payload.email !== process.env.ADMIN_EMAIL || payload.role !== "owner")
      throw new Error("invalid");
    return String(payload.email);
  } catch {
    throw Object.assign(new Error("Authentication required"), {
      statusCode: 401,
    });
  }
}
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = process.env.ALLOWED_ORIGIN;
  if (origin && allowed && new URL(origin).origin !== new URL(allowed).origin)
    throw Object.assign(new Error("Origin not allowed"), { statusCode: 403 });
}
