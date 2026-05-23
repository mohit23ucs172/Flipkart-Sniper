// src/scraper.ts

import { chromium, type Browser, type Page } from "playwright";

// These rotate on each request to reduce fingerprinting
const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
];

function randomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

async function buildStealthPage(browser: Browser): Promise<Page> {
  const context = await browser.newContext({
    userAgent: randomUserAgent(),
    viewport: { width: 1366, height: 768 },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    // Masking WebDriver flag — Flipkart checks this
    javaScriptEnabled: true,
    extraHTTPHeaders: {
      "Accept-Language": "en-IN,en;q=0.9",
      "Accept-Encoding": "gzip, deflate, br",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "sec-ch-ua": '"Chromium";v="124", "Google Chrome";v="124"',
      "sec-ch-ua-platform": '"Windows"',
    },
  });

  const page = await context.newPage();

  // Override navigator.webdriver — headless browsers expose this by default
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
  });

  return page;
}

export interface ScrapeResult {
  price: number | null;
  outOfStock: boolean;
  error: string | null;
}

/**
 * Selectors Flipkart uses — these change periodically.
 * Ordered by specificity: most reliable first.
 */
const PRICE_SELECTORS = [
  // Main product price container (May 2026)
  "div._1psv1ze8r div.v1zwn21l.v1zwn24",
  "div._1psv1ze4n div.v1zwn21l.v1zwn24",
  "div.v1zwn21l.v1zwn24._1psv1zefu",
  "div.Nx9bqj.CxhGGd",
  "div._30jeq3._16Jk6d",
  "div._30jeq3",
  "[class*='_30jeq3']",
];

const OUT_OF_STOCK_SELECTORS = [
  "div._16FRp0",
  "div[class*='_16FRp0']",
  "button[disabled][class*='_2KpZ6l']",
];

export async function scrapePrice(url: string): Promise<ScrapeResult> {
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled", // Key anti-detection flag
      "--disable-dev-shm-usage",
    ],
  });

  try {
    const page = await buildStealthPage(browser);

    // Random human-like delay before navigation
    await page.waitForTimeout(500 + Math.random() * 1000);

    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });

    if (!response || response.status() >= 400) {
      return { price: null, outOfStock: false, error: `HTTP ${response?.status()}` };
    }

    // Check out of stock first
    for (const selector of OUT_OF_STOCK_SELECTORS) {
      const el = await page.$(selector);
      if (el) {
        return { price: null, outOfStock: true, error: null };
      }
    }

    // Try each price selector in order
let priceText: string | null = null;

try {
  priceText = await page.evaluate(() => {
    // Get all elements containing ONLY a price
    const allEls = Array.from(document.querySelectorAll("div.v1zwn21l"));
    const priceEls = allEls.filter(el =>
      /^₹[\d,]+$/.test(el.textContent?.trim() ?? "")
    );

    if (priceEls.length === 0) return null;

    // The main product price is always in the top half of the page
    // Filter out anything below the fold (similar products section)
    const viewportHeight = window.innerHeight;
    const topPrices = priceEls.filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.top < viewportHeight * 2;
    });

    // Among top prices, pick the one with the largest font size
    // Main product price is always displayed bigger than similar products
    let bestEl = topPrices[0];
    let bestSize = 0;

    for (const el of topPrices) {
      const size = parseFloat(window.getComputedStyle(el).fontSize);
      if (size > bestSize) {
        bestSize = size;
        bestEl = el;
      }
    }

    return bestEl?.textContent?.trim() ?? null;
  });
} catch { /* fallback below */ }

// Fallback — old selectors
if (!priceText) {
  for (const selector of PRICE_SELECTORS) {
    try {
      await page.waitForSelector(selector, { timeout: 5_000 });
      const texts = await page.$$eval(selector, (els) =>
        els.map((el) => el.textContent?.trim() ?? "")
      );
      priceText = texts.find((t) => /^₹[\d,]+$/.test(t)) ?? null;
      if (priceText) break;
    } catch { continue; }
  }
}
    if (!priceText) {
      return { price: null, outOfStock: false, error: "Price element not found — selector may have changed" };
    }

    // Clean "₹1,23,456" → 123456
    const cleaned = priceText.replace(/[₹,\s]/g, "").trim();
    const price = parseFloat(cleaned);

    if (isNaN(price)) {
      return { price: null, outOfStock: false, error: `Could not parse price from: "${priceText}"` };
    }

    return { price, outOfStock: false, error: null };

  } catch (err) {
    return {
      price: null,
      outOfStock: false,
      error: `Scrape failed: ${(err as Error).message}`,
    };
  } finally {
    await browser.close(); // Always close — memory leak otherwise
  }
}