// Single source of page titles/descriptions. Read by the <SEO> component at
// runtime and by the build (src/entry-server.tsx, scripts/prerender.mjs) to
// write one HTML file per page, so crawlers and link previews see the right
// tags without running JS. The server functions (netlify/lib) read SITE_URL.
// Keep imports relative: netlify/lib can't resolve the "@/" alias.

export const SITE_URL = "https://www.kitsonexus.com";
export const OG_IMAGE = `${SITE_URL}/logo.jpeg`;

// The title of 404.html, the page sent for any address that isn't a page.
export const NOT_FOUND_TITLE = "Page not found | Kitso Nexus Advisory";

export interface PageMeta {
  title: string;
  description: string;
  image?: string; // the link preview picture, when a page has its own
}

export const PAGE_META = {
  "/": {
    title: "Kitso Nexus Advisory | ERP Consulting & Implementation in Botswana",
    description:
      "Kitso Nexus Advisory helps businesses in Southern Africa streamline operations with expert ERP consulting and implementation. Based in Gaborone, Botswana.",
  },
  "/services": {
    title: "Our Services | ERP Implementation, Training & Support | Kitso Nexus",
    description:
      "Explore our ERP services: implementation, customization, training, data migration, and ongoing support retainers across Southern Africa.",
  },
  "/about": {
    title: "About Us | Kitso Nexus Advisory — Gaborone, Botswana",
    description:
      "Learn about Kitso Nexus Advisory — a Botswana-based ERP consultancy helping businesses work smarter through intelligent operations.",
  },
  "/contact": {
    title: "Contact Us | Kitso Nexus Advisory",
    description:
      "Get in touch with Kitso Nexus Advisory. Book a free consultation or send us a message. Based in Gaborone, Botswana.",
  },
  "/privacy": {
    title: "Privacy Notice | Kitso Nexus Advisory",
    description:
      "What kitsonexus.com collects, why, who sees it and where it's kept, and how to stop our messages or have your details deleted.",
  },
  "/fit": {
    title: "Is Odoo right for your business? Free 4-minute check | Kitso Nexus",
    description:
      "Answer a few quick questions and get an honest verdict, your business health score, and what your current way of working costs you each year, in Pula.",
    image: `${SITE_URL}/og/fit-check.jpg`,
  },
} as const satisfies Record<string, PageMeta>;

export type PagePath = keyof typeof PAGE_META;

export const PAGE_PATHS = Object.keys(PAGE_META) as PagePath[];

export const pageUrl = (path: PagePath) => `${SITE_URL}${path}`;

export const pageImage = (path: PagePath): string => (PAGE_META[path] as PageMeta).image ?? OG_IMAGE;
