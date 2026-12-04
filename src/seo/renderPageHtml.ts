import { NOT_FOUND_TITLE, PAGE_META, PagePath, pageImage, pageUrl } from "./pageMeta";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Throws if a tag is missing, so a change to index.html fails the build
// instead of silently shipping pages with the home page's tags.
const swap = (html: string, pattern: RegExp, value: string) => {
  if (!pattern.test(html)) throw new Error(`Saving pages: index.html has no tag matching ${pattern}`);
  // Function replacer, so "$" in copy is never read as a replacement pattern.
  return html.replace(pattern, (_, open: string, close: string) => open + value + close);
};

const TITLE = /(<title>)[^<]*(<\/title>)/;
const ROBOTS = /(<meta name="robots" content=")[^"]*(")/;
const EMPTY_ROOT = '<div id="root"></div>';

// Rewrites the page-specific head tags in the built index.html for one route.
export const renderPageHtml = (template: string, path: PagePath): string => {
  const { title, description } = PAGE_META[path];
  const url = pageUrl(path);

  // [opening of the tag up to the value, new value]; the value runs to the next quote.
  const attrs: [string, string][] = [
    ['<meta name="description" content="', description],
    ['<link rel="canonical" href="', url],
    ['<meta property="og:title" content="', title],
    ['<meta property="og:description" content="', description],
    ['<meta property="og:url" content="', url],
    ['<meta name="twitter:title" content="', title],
    ['<meta name="twitter:description" content="', description],
    ['<meta property="og:image" content="', pageImage(path)],
    ['<meta name="twitter:image" content="', pageImage(path)],
  ];

  return attrs.reduce(
    (html, [open, value]) => swap(html, new RegExp(`(${open})[^"]*(")`), escapeHtml(value)),
    swap(template, TITLE, escapeHtml(title)),
  );
};

// The head for 404.html, which the host sends with a "not found" status for any
// address that isn't a page.
export const renderNotFoundHtml = (template: string): string =>
  swap(swap(template, TITLE, escapeHtml(NOT_FOUND_TITLE)), ROBOTS, "noindex");

// The empty shell the fit check report is drawn in. It has no words of its own,
// so search engines are told to leave it out.
export const renderShellHtml = (template: string): string => swap(template, ROBOTS, "noindex");

// Puts a page's saved HTML into the empty box the site draws into, so search
// engines and AI tools read the words and links without running the site's code.
export const withBody = (html: string, body: string): string => {
  if (!html.includes(EMPTY_ROOT)) throw new Error(`withBody: no empty ${EMPTY_ROOT} to fill`);
  return html.replace(EMPTY_ROOT, () => `<div id="root">${body}</div>`);
};
