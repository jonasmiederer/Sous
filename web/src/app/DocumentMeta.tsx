/**
 * Per-route document metadata: the page title, a canonical link, and a robots
 * directive. Only the signed-out pages are indexable; every signed-in screen
 * is `noindex` because a crawler only ever sees its redirect to sign-in.
 * Keep PUBLIC_PATHS in sync with PUBLIC_WEB_PATHS in infra/lib/sousStack.ts
 * (the sitemap).
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router';

export const SITE_NAME = 'Sous';
export const DEFAULT_TITLE = 'Sous · AI meal planner for your household';

const PUBLIC_PATHS: ReadonlySet<string> = new Set(['/sign-in', '/sign-up']);

/** Page titles by exact path, then by prefix (first match wins). */
const EXACT_TITLES: Record<string, string> = {
  '/sign-in': 'Sign in',
  '/sign-up': 'Create an account',
  '/sign-up/confirm': 'Confirm your email',
  '/plans': 'Meal plans',
  '/plans/new': 'New meal plan',
  '/grocery': 'Grocery lists',
  '/fridge': 'Fridge',
  '/preferences': 'Preferences',
  '/households': 'Households',
  '/households/members': 'Household members',
};
const PREFIX_TITLES: ReadonlyArray<[string, string]> = [
  ['/plans/', 'Meal plan'],
  ['/grocery/', 'Grocery list'],
  ['/invitations/', 'Household invitation'],
];

/** The document title for a path; `/` and unknown paths get the default. */
export function pageTitle(pathname: string): string {
  const page = EXACT_TITLES[pathname] ?? PREFIX_TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1];
  return page ? `${page} · ${SITE_NAME}` : DEFAULT_TITLE;
}

export function isIndexable(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname);
}

/** Returns the `<head>` element matching `selector`, creating it with `attrs` if missing. */
function headElement(tag: 'meta' | 'link', selector: string, attrs: Record<string, string>): HTMLElement {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.head.appendChild(el);
  }
  return el;
}

/** Renders nothing; keeps `<head>` in step with the current route. */
export function DocumentMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const title = pageTitle(pathname);
    document.title = title;
    headElement('meta', 'meta[property="og:title"]', { property: 'og:title' }).setAttribute('content', title);
    const indexable = isIndexable(pathname);
    headElement('meta', 'meta[name="robots"]', { name: 'robots' }).setAttribute(
      'content',
      indexable ? 'index, follow' : 'noindex, nofollow',
    );
    const url = `${window.location.origin}${pathname}`;
    headElement('meta', 'meta[property="og:url"]', { property: 'og:url' }).setAttribute('content', url);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (indexable) headElement('link', 'link[rel="canonical"]', { rel: 'canonical' }).setAttribute('href', url);
    else canonical?.remove();
  }, [pathname]);
  return null;
}
