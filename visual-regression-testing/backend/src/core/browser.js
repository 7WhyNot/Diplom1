import { chromium } from "playwright";

const MAX_CAPTURE_DELAY_MS = 10000;
const WAIT_SELECTOR_TIMEOUT_MS = 15000;

let browserInstance = null;

const cleanupBrowser = async () => {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
  process.exit(0);
};

process.on("SIGTERM", cleanupBrowser);
process.on("SIGINT", cleanupBrowser);

async function getBrowser() {
  if (!browserInstance) {
    browserInstance = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }
  return browserInstance;
}

function normalizeHeaders(headers) {
  if (!headers || typeof headers !== "object" || Array.isArray(headers)) {
    return null;
  }
  const entries = Object.entries(headers).filter(
    ([, value]) => value !== null && value !== undefined
  );
  if (entries.length === 0) return null;
  return Object.fromEntries(entries.map(([key, value]) => [key, String(value)]));
}

function normalizeCookies(cookies, targetUrl) {
  if (!Array.isArray(cookies)) return [];
  return cookies
    .filter((cookie) => cookie && typeof cookie.name === "string" && cookie.value !== undefined)
    .map((cookie) => {
      const { domain, path, url, ...rest } = cookie;
      if (url) {
        return { ...rest, url, value: String(cookie.value) };
      }
      if (domain) {
        return { ...rest, domain, path: path || "/", value: String(cookie.value) };
      }
      return { ...rest, url: targetUrl, value: String(cookie.value) };
    });
}

export async function takeScreenshot(url, options = {}) {
  const {
    width,
    height,
    ignoreSelectors = [],
    userAgent = null,
    headers = null,
    cookies = null,
    captureDelayMs = 0,
    waitForSelector = null,
  } = options;

  const browser = await getBrowser();

  const contextOptions = {
    viewport: { width, height },
  };

  if (userAgent) {
    contextOptions.userAgent = userAgent;
  }

  const extraHeaders = normalizeHeaders(headers);
  if (extraHeaders) {
    contextOptions.extraHTTPHeaders = extraHeaders;
  }

  const context = await browser.newContext(contextOptions);

  const normalizedCookies = normalizeCookies(cookies, url);
  if (normalizedCookies.length > 0) {
    await context.addCookies(normalizedCookies);
  }

  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });

    if (waitForSelector) {
      await page.waitForSelector(waitForSelector, { timeout: WAIT_SELECTOR_TIMEOUT_MS });
    }

    const delay = Math.min(Math.max(parseInt(captureDelayMs, 10) || 0, 0), MAX_CAPTURE_DELAY_MS);
    if (delay > 0) {
      await page.waitForTimeout(delay);
    }

    await page.addStyleTag({ content: `
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        caret-color: transparent !important;
      }
    `});

    if (ignoreSelectors && ignoreSelectors.length > 0) {
      await page.evaluate((selectors) => {
        selectors.forEach((selector) => {
          document.querySelectorAll(selector).forEach((el) => {
            el.style.backgroundColor = "#000000";
            el.style.color = "#000000";
            el.style.borderColor = "#000000";
            el.style.backgroundImage = "none";
          });
        });
      }, ignoreSelectors);
    }

    const screenshotBuffer = await page.screenshot({ fullPage: true });
    return screenshotBuffer;
  } catch (error) {
    throw new Error(`Browser error: ${error.message}`);
  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
  }
}
