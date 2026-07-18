/** Displayed platform version. Kept in sync with package.json manually. */
export const APP_VERSION = "0.1.0";

export function runtimeEnv(): string {
  return process.env.NODE_ENV ?? "development";
}
