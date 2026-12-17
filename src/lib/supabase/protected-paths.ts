/**
 * Top-level paths that send a signed-out visitor to /login. Anything that is
 * neither here nor a real public page falls through to Next and gets a real
 * 404. protected-paths.test.ts fails if a new route folder is in neither list.
 */
export const PROTECTED_PREFIXES = [
  "/admin",
  "/api",
  "/client",
  "/contracts",
  "/dashboard",
  "/freelancer",
  "/profil",
];

export function isProtectedPath(pathname: string): boolean {
  let path: string;
  try {
    path = decodeURIComponent(pathname).toLowerCase();
  } catch {
    return true;
  }
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}
