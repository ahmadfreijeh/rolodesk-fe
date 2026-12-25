export const SIGN_IN_PATH = "/login";
const HOME_PATH = "/";

/** The sign-in URL that brings the user back to the page they're on. */
export function signInUrl({ pathname, search }: Location): string {
  const path = pathname + search;
  if (path === HOME_PATH) return SIGN_IN_PATH;
  return `${SIGN_IN_PATH}?${new URLSearchParams({ next: path })}`;
}

/** Where to go after signing in. Only paths inside the app are accepted. */
export function returnPath({ origin, search }: Location): string {
  const next = new URLSearchParams(search).get("next");
  if (!next?.startsWith("/") || !URL.canParse(next, origin)) return HOME_PATH;

  // Parsed the way the browser would, so "//host" and "/\host" are caught.
  const url = new URL(next, origin);
  const isInsideApp =
    url.origin === origin &&
    !url.pathname.startsWith("//") &&
    url.pathname !== SIGN_IN_PATH;
  return isInsideApp ? url.pathname + url.search : HOME_PATH;
}
