// Edge-safe (used by proxy.ts too): no Node-only or server-only imports here.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "cw_session";
export const SESSION_DAYS = 7;

export type SessionPayload = { sub: string; role: "learner" | "admin" };

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: SessionPayload) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(key());
}

export async function verifyToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: payload.role === "admin" ? "admin" : "learner" };
  } catch {
    return null;
  }
}
