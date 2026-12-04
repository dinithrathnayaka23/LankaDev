// Bundlers replace the literal `process.env.NODE_ENV`, so dev-only code is removed from
// production builds. Without a bundler `process` may not exist: treat that as development.
declare const process: { readonly env: { readonly NODE_ENV?: string } };

/** `true` unless `process.env.NODE_ENV` is `"production"`. @internal */
export function isDevelopment(): boolean {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return true;
  }
}

/** Logs a `[lankadev]` warning in development only. @internal */
export function warnDev(message: string): void {
  if (isDevelopment()) console.warn(`[lankadev] ${message}`);
}
