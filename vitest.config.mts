import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Fixed, non-secret placeholders so src/lib/env.ts's fail-fast validation
    // doesn't throw on import in a test process. Never touches the real .env
    // or the developer database — see tests/unit/db mocks in individual files.
    env: {
      DATABASE_URL: "postgresql://test:test@localhost:5432/test_db?schema=public",
      AUTH_SECRET: "test-auth-secret-not-used-for-anything-real",
      NEXTAUTH_URL: "http://localhost:3000",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
  },
});
