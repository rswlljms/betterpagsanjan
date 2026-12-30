import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";
import { chromium } from "playwright";

// Run against the production output. Never connect to a deployed instance.
const app = next({ dev: false, hostname: "127.0.0.1" });
const server = createServer(app.getRequestHandler());
const viewport = { width: 390, height: 844 };
let browser;

try {
  browser = await chromium.launch({ channel: "chrome" });
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseURL = "http://127.0.0.1:" + server.address().port;
  const page = await browser.newPage({
    baseURL,
    viewport,
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  function recordPageError(page, error) {
    errors.push(`${page.url()}\n${error.stack ?? error.message}`);
  }
  page.on("pageerror", (error) => recordPageError(page, error));
  await page.route("https://**/*", (route) => route.abort());
  const observation = {
    time: "2000-01-01T11:30",
    temperature_2m: 0,
    apparent_temperature: 0,
    relative_humidity_2m: 0,
    wind_speed_10m: 0,
    wind_direction_10m: 0,
    visibility: 0,
    weather_code: 999,
  };
  await page.route("https://api.open-meteo.com/**", (route) =>
    route.fulfill({ json: { current: observation } }),
  );
  await page.goto("/");
  await page.getByText("Weather unavailable").waitFor();
  observation.weather_code = 0;
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByText(/Older observation .*2000/).waitFor();
  await page.goto("/ask");
  const question = page.locator("#ask-input");
  await question.fill("Magkano ang CENOMAR?");
  await question.press("Enter");
  const answer = page.getByRole("region", { name: "Current answer" });
  await answer.getByText("This guide covers a different service").waitFor();
  assert.doesNotMatch(await answer.innerText(), /₱|Summarize with Gemini/);
  await question.fill("Tulong po, may aksidente!");
  await question.press("Enter");
  await answer.locator('a[href="tel:911"]').waitFor();
  await page.goto("/search?q=birth+certificate");
  const input = page.locator("#site-search");
  await input.press("ArrowDown");
  assert.equal(
    await page.locator("a:focus").getAttribute("href"),
    "/services/birth-certificate",
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(":focus").getAttribute("id"), "site-search");
  await input.fill("Layugan Multi-Purpose 2027");
  const held = page.locator('main a[href="/projects/prop-2027-dpwh-13189"]');
  await held
    .getByText("Possible match, unconfirmed", { exact: true })
    .waitFor();
  await page.selectOption('select[name="status"]', "verified");
  await held.waitFor({ state: "detached" });
  for (const [url, selector] of [
    [
      "/government?filter=officials#office-municipal-treasurer",
      "#office-municipal-treasurer details[open]",
    ],
    [
      "/government?filter=offices#official-sb-secretary",
      "#official-sb-secretary details[open]",
    ],
    [
      "/announcements?q=spes#pagsanjan-circular-energy-housing-moa",
      "#pagsanjan-circular-energy-housing-moa[open]",
    ],
    [
      "/map?category=government#location-binan-covered-court",
      "#location-binan-covered-court",
    ],
  ]) {
    await page.goto(url);
    await page.waitForURL(
      (current) =>
        current.search === "" && current.hash === new URL(url, baseURL).hash,
    );
    await page.locator(selector).waitFor();
  }
  const budgetLink = page.locator(
    '#location-binan-covered-court a[href*="budget.bettergov.ph"]',
  );
  assert.match(await budgetLink.innerText(), /BetterGov/i);
  await page.getByText(/All pins are approximate/).waitFor();
  // A late route error bundle used to make React hydrate <main> twice.
  await page.route(
    "**/_next/static/chunks/app/error-*.js",
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.continue();
    },
    { times: 1 },
  );
  await page.goto("/barangays/zonal-values?class=constructor");
  assert.equal(await page.locator('select[name="class"]').inputValue(), "");
  assert.deepEqual(errors, []);
  await page.goto("/services/barangay-clearance");
  const pendingCorrection = page
    .locator('[role="note"]')
    .getByRole("link", { name: /Suggest a correction/ });
  assert.equal(
    await pendingCorrection.getAttribute("href"),
    "/suggest?subject=Barangay+Clearance&path=%2Fservices%2Fbarangay-clearance&kind=verification",
  );
  const bannerCorrection = page
    .locator('section[aria-label="Suggest a correction"]')
    .getByRole("link", { name: /Suggest a correction/ });
  assert.equal(
    await bannerCorrection.getAttribute("href"),
    "/suggest?subject=Barangay+Clearance&path=%2Fservices%2Fbarangay-clearance",
  );
  await pendingCorrection.click();
  await page.waitForURL(/\/suggest\?.*subject=Barangay\+Clearance/);
  assert.equal(
    await page.locator("#suggest-subject").inputValue(),
    "Barangay Clearance",
  );
  assert.equal(
    await page.locator("#suggest-path").inputValue(),
    "/services/barangay-clearance",
  );
  assert.equal(
    await page.locator('input[name="kind"][value="verification"]').isChecked(),
    true,
  );
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await page
    .locator('[role="alert"]')
    .getByText(/at least 10 characters/)
    .waitFor();
  await page.route("**/api/corrections", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, reference: "BP-99" }),
    }),
  );
  await page
    .locator("#suggest-details")
    .fill("Barangay office posted updated schedule at the hall entrance.");
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await page
    .locator('[role="status"]')
    .getByText("Thank you — your suggestion was received.")
    .waitFor();
  await page.locator('[role="status"]').getByText("Reference: BP-99").waitFor();
  await page.unroute("**/api/corrections");
  await page.goto("/emergency");
  const emergencyCorrection = page
    .getByRole("link", { name: /Suggest verified source/ })
    .first();
  assert.match(
    await emergencyCorrection.getAttribute("href"),
    /^\/suggest\?.*kind=verification/,
  );
  await page.goto("/projects/dpwh-25dh0012");
  const cancellationResolution = page.locator(
    'main a[href$="/notice_of_award/cancelled_25dh0012.pdf"]',
  );
  assert.match(await cancellationResolution.innerText(), /\(PDF\)/);
  await page.getByText(/CW-2025-034/).waitFor();
  await page.getByText("Cancelled", { exact: true }).first().waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "View project record on BetterGov.PH" })
      .getAttribute("href"),
    "https://transparency.bettergov.ph/dpwh/projects/25DH0012",
  );
  assert.equal(
    await page
      .getByRole("link", { name: "Check official DPWH PCMA-Web" })
      .getAttribute("href"),
    "https://apps2.dpwh.gov.ph/infra_projects/",
  );
  await page.goto("/transparency/coa-2025");
  await page
    .locator(
      'main a[href="https://audits.bettergov.ph/lgu/mun-pagsanjan-laguna"]',
    )
    .first()
    .waitFor();
  await page.goto("/statistics");
  await page
    .locator(
      'main a[href="https://www.officialgazette.gov.ph/downloads/2025/07jul/20250711-PROC-973-FRM.pdf"]',
    )
    .first()
    .waitFor();
  await page
    .locator(
      'main a[href="https://naro.law.upd.edu.ph/storage/01JWQ5QQV26SB6SMK05WX05VAR.pdf#page=17"]',
    )
    .first()
    .waitFor();
  await page.goto("/resolutions?q=23-2026");
  await page.getByText("0 resolutions found").waitFor();
  await page.goto("/ordinances?q=09-2026");
  await page.locator("#ordinance-search").waitFor();
  assert.equal(
    await page
      .locator('main li a[href^="/ordinances/"]')
      .first()
      .getAttribute("href"),
    "/ordinances/municipal-ordinance-no-09-2026",
  );
  assert.deepEqual(errors, []);

  const staticPage = await browser.newPage({
    baseURL,
    viewport,
    javaScriptEnabled: false,
  });
  for (const [path, href] of [
    ["/emergency", "tel:911"],
    ["/search?q=birth", "/services/birth-certificate"],
    ["/projects", "/projects/"],
    ["/ordinances", "/ordinances/"],
    ["/resolutions", "/resolutions/"],
    ["/transparency", "/transparency/coa-"],
    ["/transparency/procurement", "/api/v1/procurement"],
    ["/barangays/zonal-values", "/api/v1/zonal-values"],
  ]) {
    await staticPage.goto(path);
    assert.ok(
      await staticPage
        .locator('main a[href^="' + href + '"]')
        .first()
        .isVisible(),
      path,
    );
    assert.doesNotMatch(
      await staticPage.locator("main").innerText(),
      /Loading (content|records)/,
    );
  }

  for (const slug of ["sipb-2022", "sre-2022"]) {
    await staticPage.goto(`/transparency/${slug}`);
    const scan = staticPage.getByRole("link", { name: "Open image" });
    const href = await scan.getAttribute("href");
    assert.match(href, /^\/images\/disclosures\//);
    const response = await staticPage.goto(href);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()["content-type"], "image/jpeg");
  }

  await staticPage.goto("/sources");
  assert.equal(
    await staticPage
      .getByRole("region", { name: "Source reviews and corrections" })
      .getByRole("link", { name: "Suggest a correction" })
      .getAttribute("href"),
    "/suggest?subject=Sources&path=%2Fsources",
  );
  await staticPage.goto(
    "/suggest?subject=Barangay+Clearance&path=%2Fservices%2Fbarangay-clearance&kind=verification",
  );
  assert.equal(
    await staticPage
      .locator('form[method="POST"][action="/api/corrections"]')
      .count(),
    1,
  );
  assert.equal(
    await staticPage.locator("#suggest-subject").getAttribute("value"),
    "Barangay Clearance",
  );
  await staticPage.goto(
    "/suggest?status=submitted&ref=BP-12&subject=Barangay+Clearance&path=%2Fservices%2Fbarangay-clearance",
  );
  await staticPage
    .locator('[role="status"]')
    .getByText("Reference: BP-12")
    .waitFor();

  const offline = await browser.newPage({ baseURL, viewport });
  offline.on("pageerror", (error) => recordPageError(offline, error));
  await offline.goto("/privacy");
  await offline.waitForFunction(
    () => navigator.serviceWorker.controller !== null,
  );
  const {
    data: { nationalHotline },
  } = await (await offline.request.get("/api/v1/emergency")).json();
  await offline.goto("/search?q=cache-regression");
  await offline.locator("#site-search").waitFor();
  await offline.goto("/services/birth-certificate");
  await offline.waitForFunction(async () =>
    Boolean(await caches.match("/services/birth-certificate")),
  );
  assert.equal(
    await offline.evaluate(async () =>
      Boolean(await caches.match("/search?q=cache-regression")),
    ),
    false,
  );
  await offline.context().setOffline(true);
  for (const path of ["/uncached", "/offline", "/emergency"]) {
    const response = await offline.goto(path);
    assert.ok(response.fromServiceWorker(), path);
    // Check after scripts have had a chance to replace the fallback HTML.
    await offline.waitForLoadState("networkidle");
    assert.equal(await offline.locator("script").count(), 0);
    if (path === "/emergency") {
      assert.equal(
        await offline
          .getByRole("link", { name: /DILG Unified 911/ })
          .getAttribute("href"),
        nationalHotline.sourceUrl,
      );
    }
    assert.ok(
      await offline.locator('main a[href="tel:911"]').isVisible(),
      path,
    );
    assert.ok(
      (await offline.locator('main a[href^="tel:"]:visible').count()) > 1,
      path,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Production browser checks passed.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
  await app.close();
}
