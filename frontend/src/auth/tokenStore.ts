/**
 * In-memory access token store.
 * Access token is NEVER stored in localStorage or sessionStorage.
 * It lives only in module memory — cleared on page reload (forces refresh flow).
 */

let _accessToken: string | null = null;

export const tokenStore = {
  get: (): string | null => _accessToken,
  set: (token: string): void => { _accessToken = token; },
  clear: (): void => { _accessToken = null; },
};
