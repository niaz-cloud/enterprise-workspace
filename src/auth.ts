import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";

import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";
import { logger } from "@/lib/logger";
import { notificationTriggers } from "@/features/notifications/triggers";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.isActive) return null;

        const passwordsMatch = await bcrypt.compare(password, user.password);
        if (!passwordsMatch) return null;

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
