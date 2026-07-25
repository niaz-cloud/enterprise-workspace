import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";

import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";
import { logger } from "@/lib/logger";
import { notificationTriggers } from "@/features/notifications/triggers";
import { checkLoginLock, recordLoginFailure, clearLoginAttempts } from "@/lib/login-rate-limit";
import { clientIpFromHeaders } from "@/features/leads/services/public-submission";

// Precomputed bcrypt hash (cost 12, matching the app's real hashing cost — see
// prisma/seed.ts) of a fixed placeholder. authorize() always compares against
// a real password hash — the user's if found, this dummy one otherwise — so
// the bcrypt.compare cost is identical whether or not the email is
// registered, closing a timing side-channel that would otherwise leak
// account existence.
const DUMMY_PASSWORD_HASH = "$2b$12$3fSmnWblcJ7cOkC3QtlxVuksQdQOnVkxapRQNmy1GybkcGOEyIYt2";

/** Thrown instead of returning null when a key is locked out from too many failed attempts. */
export class TooManyLoginAttemptsError extends CredentialsSignin {
  static override type = "TooManyLoginAttemptsError";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        // Throttle on both the email and the source IP, so an attacker can't
        // dodge the lockout by rotating one dimension while holding the
        // other fixed (spraying many emails from one IP, or one email from
        // many IPs).
        const emailKey = `email:${email.trim().toLowerCase()}`;
        const ipKey = `ip:${clientIpFromHeaders(request.headers)}`;

        if (checkLoginLock(emailKey).locked || checkLoginLock(ipKey).locked) {
          throw new TooManyLoginAttemptsError();
        }

        const user = await db.user.findUnique({ where: { email } });

        // Always run bcrypt.compare — against the real hash if the user
        // exists, a dummy one otherwise — before branching on the result.
        const passwordsMatch = await bcrypt.compare(password, user?.password ?? DUMMY_PASSWORD_HASH);

        if (!user || !user.isActive || !passwordsMatch) {
          const emailStatus = recordLoginFailure(emailKey);
          const ipStatus = recordLoginFailure(ipKey);
          if (emailStatus.locked || ipStatus.locked) throw new TooManyLoginAttemptsError();
          return null;
        }

        clearLoginAttempts(emailKey);
        clearLoginAttempts(ipKey);

        db.user
          .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
          .catch((error) => logger.warn("Failed to update lastLoginAt", { error: String(error) }));

        // Security notification for the account (best-effort, non-blocking).
        void notificationTriggers.authLoginAlert({ userId: user.id });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
});
