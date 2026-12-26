import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { fixture } from "./fixture.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const origin = process.argv[2] || "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
try {
  console.log(browser.version());
  const page = await browser.newPage({ deviceScaleFactor: 0.55 });
  page.setDefaultTimeout(8000);
  await page.addInitScript(() => {
    const revoke = URL.revokeObjectURL;
    window.revoked = [];
    URL.revokeObjectURL = (url) => {
      window.revoked.push(url);
      revoke(url);
    };
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      errors.push(m.text().slice(0, 160));
  });
  page.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      (new URL(r.url()).origin !== origin ||
        r.method() !== "GET" ||
        r.postData() ||
        /sample-|locked\.pdf/.test(r.url()))
    )
      errors.push("Unexpected network request");
  });
  const loc = (s) => page.locator(s).first();
  const click = (name) => page.getByText(name, { exact: true }).last().click();
  const input = loc("input[type=file]");
  const go = async (tool) => {
    await page.goto(origin + (tool ? "/" + tool + "-pdf" : "/"), {
      waitUntil: "networkidle",
      timeout: 30000,
    });
  };
  const widths = [375, 768, 1366, 1920];
  const resize = async (width) => {
    await page.setViewportSize({
      width,
      height:
        width === 375
          ? 812
          : width === 768
            ? 1024
            : width === 1366
              ? 900
              : 1080,
    });
    await page.waitForTimeout(220);
  };
  async function layout(name) {
    for (const width of widths) {
      await resize(width);
      const issues = await page.evaluate(() => {
        const items = [
          ...document.querySelectorAll(
            ".sheet,.panel,.studio button,header,main",
          ),
        ];
        return items
          .filter(
            (el) =>
              el.scrollWidth > el.clientWidth + 2 ||
              (el.classList.contains("sheet") &&
                el.offsetHeight > el.parentElement.clientHeight),
          )
          .map((el) => el.tagName + " " + el.className.slice(0, 16));
      });
      assert.deepEqual(issues, [], name + " " + width + " overflow " + issues);
      if (process.env.SHOTS)
        await page.screenshot({
          path: ".next/" + name + width + ".png",
          fullPage: true,
        });
    }
  }
  const one = await fixture(1, 800),
    ten = await fixture(10);
  await go("");
  await layout("home");
  for (const tool of ["merge", "split", "organize"]) {
    await go(tool);
    if (tool === "merge") {
      if (process.env.SHOTS)
        await page.screenshot({ path: ".next/upload.png" });
      await input.setInputFiles([
        one,
        { ...one, name: "bad.pdf", buffer: Buffer.from("invalid") },
        { ...one, name: "empty.pdf", buffer: Buffer.alloc(0) },
      ]);
      await loc(".sheet canvas:visible").waitFor();
      assert.equal(await page.locator("[role=alert] li").count(), 2);
      await click("Dismiss all");
      await input.evaluate((el) => {
        const dt = new DataTransfer();
        const f = new File([new Uint8Array([37, 80, 68, 70, 45])], "dup.pdf", {
          type: "application/pdf",
        });
        dt.items.add(f);
        dt.items.add(f);
        el.files = dt.files;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await page.getByText(/already been selected/).waitFor();
      await click("Dismiss all");
    }
    await input.setInputFiles({ ...ten, name: "Long".repeat(54) + ".pdf" });
    await page.locator(".sheet canvas:visible").nth(1).waitFor();
    await layout(tool);
  }
  await resize(375);
  const preview = loc(".thumbnail");
  await preview.focus();
  await page.keyboard.press("Enter");
  await loc("dialog canvas:visible").waitFor();
  await page.keyboard.press("Escape");
  assert(
    await preview.evaluate(
      (el) =>
        document.activeElement === el &&
        getComputedStyle(el).outlineStyle !== "none",
    ),
  );
  await loc(".sheet input").press("Space");
  await page.getByText("1 selected", { exact: true }).waitFor();
  await loc('[title="Move later"]').press("Enter");
  await page.locator(".sheet input:checked").waitFor();
  await click("Reset changes");
  await click("Select all");
  await click("Delete selected");
  assert(await loc("button.primary").isDisabled());
  await click("Reset changes");
  await input.setInputFiles(one);
  await page.getByText("sample-1.pdf", { exact: true }).waitFor();
  await input.setInputFiles(ten);
  await page.getByText("sample-10.pdf", { exact: true }).waitFor();
  await input.setInputFiles(one);
  await page.getByText("sample-1.pdf", { exact: true }).waitFor();
  await loc("canvas:visible").waitFor();
  assert(await loc("canvas").evaluate((c) => c.width > c.height));
  await loc("button.primary").evaluate((el) => {
    el.click();
    el.click();
  });
  await loc(".panel canvas:visible").waitFor();
  if (process.env.SHOTS) await page.screenshot({ path: ".next/result.png" });
  const url = await loc("a[download]").getAttribute("href");
  await click("Start over");
  await input.waitFor({ state: "attached" });
  assert(await page.evaluate((url) => window.revoked.includes(url), url));
  await resize(1366);
  await input.setInputFiles(ten);
  await loc("canvas:visible").waitFor();
  await loc('header a[href="/split-pdf"]').click();
  await page.waitForURL("**/split-pdf");
  await input.waitFor({ state: "attached" });
  assert.equal(await page.locator(".sheet").count(), 0);
  await page.waitForTimeout(400);
  assert.equal(page.workers().length, 0);
  console.log("edges and navigation passed", errors);
  await page.close();
  for (const n of [10, 50, 100]) {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await p.goto(origin + "/organize-pdf", { waitUntil: "networkidle" });
    const file = await fixture(n);
    await p.evaluate(() => {
      window.start = performance.now();
    });
    await p.locator("input[type=file]").first().setInputFiles(file);
    const stats = await p.evaluate(async (n) => {
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      const elapsed = () => Math.round(performance.now() - window.start);
      let first,
        six,
        maxMounted = 0;
      const seen = new Set();
      let box;
      while (seen.size < n && elapsed() < 15000) {
        await frame();
        const cards = [...document.querySelectorAll(".sheet")];
        const ready = cards.filter((c) =>
          c.querySelector("canvas:not([hidden])"),
        );
        maxMounted = Math.max(maxMounted, cards.length);
        if (ready.length) first ??= elapsed();
        if (ready.length >= 6) six ??= elapsed();
        for (const c of ready)
          seen.add(c.querySelector("label").textContent.trim());
        if (cards.length && cards.length === ready.length) {
          box = cards[0].parentElement.parentElement.parentElement;
          box.scrollTop += 320;
        }
      }
      const all = elapsed();
      const start = await frame();
      let now = start,
        frames = 0;
      while (now - start < 2000) {
        box.scrollTop =
          (box.scrollHeight - box.clientHeight) * (1 - (now - start) / 2000);
        now = await frame();
        frames++;
      }
      return {
        n,
        first,
        six,
        all,
        seen: seen.size,
        maxMounted,
        fps: Math.round((frames * 10000) / (now - start)) / 10,
      };
    }, n);
    console.log(stats);
    assert.equal(stats.seen, n);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
