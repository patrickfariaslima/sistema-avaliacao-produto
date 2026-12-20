import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const ALGORITHM = "HS256";

export type Session = { accountId: string };

function getKey() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("Defina SESSION_SECRET.");
  }

  return new TextEncoder().encode(secret);
}

/** Grava o cookie: use somente em Route Handler ou Server Function. */
export async function createSession(accountId: string): Promise<void> {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(accountId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_SECONDS,
    path: "/",
  });
}

/** Lê o cookie: em Server Component, chame dentro de `<Suspense>`. */
export async function getSession(): Promise<Session | null> {
  // Fora do `try`: o Next usa exceções aqui para adiar o prerender.
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const key = getKey();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [ALGORITHM],
      requiredClaims: ["sub", "exp"],
    });

    return payload.sub ? { accountId: payload.sub } : null;
  } catch {
    return null;
  }
}

/** Apaga o cookie: use somente em Route Handler ou Server Function. */
export async function deleteSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
