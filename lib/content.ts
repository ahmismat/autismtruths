import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");
const PAGES_DIR = path.join(CONTENT_DIR, "pages");
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

function prefixAssets(html: string): string {
  if (!BASE_PATH) return html;
  return html
    .replace(/src="\/assets\//g, `src="${BASE_PATH}/assets/`)
    .replace(/href="\/(?!\/)/g, `href="${BASE_PATH}/`);
}

export interface SidebarItem {
  label: string;
  href: string;
  external: boolean;
}

export interface HomepageData {
  heroSlides: { image: string; alt: string }[];
  miniSlides: { image: string; alt: string }[];
  leftFadingImages: string[];
  rightFadingImages: string[];
  tickerTitle: string;
  tickerItems: { label: string; href: string; external: boolean }[];
}

export interface PageIndexEntry {
  slug: string;
  title: string;
  rawTitle: string;
  section: string;
  heading: string;
  isHub: boolean;
}

export interface PageData {
  slug: string;
  rawTitle: string;
  title: string;
  section: string;
  bannerImage: string;
  heading: string;
  isHub: boolean;
  hasComments: boolean;
  bodyHtml: string;
  excerpt: string;
  wordCount?: number;
  readMinutes?: number;
  toc?: { id: string; label: string }[];
}

export function getSidebarItems(): SidebarItem[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "sidebar.json"), "utf8");
  const items: SidebarItem[] = JSON.parse(raw);
  if (!BASE_PATH) return items;
  return items.map((item) =>
    item.href.startsWith("/assets/")
      ? { ...item, href: `${BASE_PATH}${item.href}` }
      : item
  );
}

export function getHomepageData(): HomepageData {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "homepage.json"), "utf8");
  const data: HomepageData = JSON.parse(raw);
  if (!BASE_PATH) return data;
  return {
    ...data,
    tickerItems: data.tickerItems.map((item) =>
      item.href.startsWith("/assets/")
        ? { ...item, href: `${BASE_PATH}${item.href}` }
        : item
    ),
  };
}

export function getAllPageIndex(): PageIndexEntry[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "pages-index.json"), "utf8");
  return JSON.parse(raw);
}

export function getPageBySlug(slug: string): PageData | null {
  const filePath = path.join(PAGES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const page: PageData = JSON.parse(raw);
  if (!BASE_PATH) return page;
  return {
    ...page,
    bannerImage: page.bannerImage.startsWith("/assets/")
      ? `${BASE_PATH}${page.bannerImage}`
      : page.bannerImage,
    bodyHtml: prefixAssets(page.bodyHtml),
  };
}
