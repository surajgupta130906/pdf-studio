import { createRequire } from "node:module";
import { PDFDocument, decodePDFRawStream, PDFArray } from "pdf-lib";
import { fixture } from "./fixture.mjs";
import JSZip from "jszip";
import assert from "node:assert/strict";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const origin = process.argv[2] || "http://localhost:3000";
async function read(bytes) {
  const pdf = await PDFDocument.load(bytes);
  for (const page of pdf.getPages()) {
    const stream = page.node.Contents();
    if (page.getWidth() === 792) {
      assert(!stream);
      continue;
    }
    const parts =
      stream instanceof PDFArray
        ? stream.asArray().map((ref) => pdf.context.lookup(ref))
        : [stream];
    const text = parts
      .map((part) =>
        Buffer.from(decodePDFRawStream(part).decode()).toString("latin1"),
      )
      .join("");
    assert(
      text.includes(
        Buffer.from("Page " + page.getWidth())
          .toString("hex")
          .toUpperCase(),
      ),
      "Expected fixture text missing",
    );
  }
  return pdf
    .getPages()
    .map((p) => [p.getWidth(), p.getHeight(), p.getRotation().angle]);
}
async function test() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    });
    page.setDefaultTimeout(12000);
    const errors = [],
      network = [],
      workers = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message.slice(0, 200));
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    page.on("request", (r) => {
      if (
        !["blob:", "data:"].includes(new URL(r.url()).protocol) &&
        (new URL(r.url()).origin !== origin ||
          r.method() !== "GET" ||
          r.postData() ||
          /sample-|%PDF-|locked\.pdf/.test(r.url()))
      )
        network.push([r.method(), new URL(r.url()).pathname]);
    });
    page.on("worker", (w) => workers.push(w.url()));
    const loc = (s) => page.locator(s);
    const click = (label) =>
      page.getByText(label, { exact: true }).last().click();
    const go = async (tool) => {
      await page.goto(origin + "/" + tool + "-pdf", {
        waitUntil: "networkidle",
        timeout: 60000,
      });
      await loc("input[type=file]").first().waitFor({ state: "attached" });
    };
    const upload = async (files) => {
      await loc("input[type=file]").first().setInputFiles(files);
      try {
        await loc("canvas:visible").first().waitFor();
      } catch (e) {
        console.log((await loc("body").innerText()).slice(0, 650));
        throw e;
      }
    };
    const output = async () => {
      await loc("button.primary").click();
      await loc("a[download]").waitFor();
      if ((await loc("a[download]").getAttribute("download")).endsWith(".pdf"))
        await loc(".panel canvas:visible").waitFor();
      const wait = page.waitForEvent("download");
      await click("Download");
      const download = await wait;
      const data = fs.readFileSync(await download.path());
      console.log(download.suggestedFilename(), data.length);
      await click("Return to workspace");
      return data;
    };
    const widths = async (bytes) => (await read(bytes)).map((p) => p[0]);
    const a = await fixture(3),
      b = await fixture(5, 500),
      ten = await fixture(10);
    await go("merge");
    const chooser = page.waitForEvent("filechooser");
    await click("Select PDF files");
    await (await chooser).setFiles([a, b]);
    await loc("canvas:visible").first().waitFor();
    assert.deepEqual(
      await widths(await output()),
      [401, 402, 403, 501, 502, 503, 504, 505],
    );
    await loc('[title="Move later"]').first().click();
    assert.deepEqual(
      await widths(await output()),
      [501, 502, 503, 504, 505, 401, 402, 403],
    );
    await loc(".sheet").first().getByText("Remove").click();
    assert(await loc("button.primary").isDisabled());
    await upload(b);
    await loc(".sheet").nth(1).waitFor();
    console.log("merge ok");
    await go("split");
    const input = loc("input[type=file]").first();
    await input.setInputFiles({
      ...a,
      buffer: Buffer.from("%PDF-1.4 garbage"),
    });
    await page.getByText(/may be empty or damaged/).waitFor();
    await input.setInputFiles("scripts/locked.pdf");
    await page.getByText(/password-protected/).waitFor();
    await upload(ten);
    const ranges = loc("input[placeholder]");
    for (const value of [
      "0",
      "-2",
      "3-1",
      "11",
      "2.5",
      "a",
      "1-",
      ",1",
      "1,,2",
      "1,",
    ]) {
      await ranges.fill(value);
      assert(await loc("button.primary").isDisabled(), value);
    }
    await ranges.fill("5, 2 - 4, 3, 4-6");
    assert.deepEqual(await widths(await output()), [405, 402, 403, 404, 406]);
    await ranges.fill("1-3, 5, 8-10");
    assert.deepEqual(
      await widths(await output()),
      [401, 402, 403, 405, 408, 409, 410],
    );
    await loc("aside input[type=checkbox]").check();
    async function unzip(expected) {
      const zip = await JSZip.loadAsync(await output());
      assert.equal(Object.keys(zip.files).length, expected.length);
      for (const [i, f] of Object.values(zip.files).entries()) {
        assert.deepEqual(
          await widths(await f.async("uint8array")),
          expected[i],
        );
      }
    }
    await unzip([[401, 402, 403], [405], [408, 409, 410]]);
    const mode = loc("aside select").first();
    await mode.selectOption("every");
    await unzip(Array.from({ length: 10 }, (_, i) => [401 + i]));
    await mode.selectOption("extract");
    const check = (n) =>
      loc(".sheet input")
        .nth(n - 1)
        .check();
    await check(1);
    await check(3);
    assert.deepEqual(await widths(await output()), [401, 403]);
    await mode.selectOption("remove");
    await click("Select all");
    assert(await loc("button.primary").isDisabled());
    await click("Deselect all");
    for (const n of [2, 3, 4]) await check(n);
    assert.deepEqual(
      await widths(await output()),
      [401, 405, 406, 407, 408, 409, 410],
    );
    console.log("split ok");
    await go("organize");
    const transfer = await page.evaluateHandle(
      ({ bytes, name }) => {
        const data = new DataTransfer();
        data.items.add(
          new File([Uint8Array.from(bytes)], name, { type: "application/pdf" }),
        );
        return data;
      },
      { bytes: [...b.buffer], name: b.name },
    );
    await loc("[aria-label*=dropzone]").dispatchEvent("drop", {
      dataTransfer: transfer,
    });
    await loc("canvas:visible").first().waitFor();
    await loc(".thumbnail").first().click();
    await loc("dialog canvas:visible").waitFor();
    await click("Next");
    await loc("dialog canvas:visible").waitFor();
    await click("Close");
    await loc('[aria-label="Drag item 1"]').dragTo(loc(".sheet").nth(4), {
      steps: 12,
    });
    // dnd-kit suppresses clicks briefly after releasing the pointer.
    await page.waitForTimeout(100);
    const firstIsLandscape = (landscape) =>
      page.waitForFunction((expected) => {
        const canvas = document.querySelector(".sheet canvas:not([hidden])");
        return canvas && canvas.width > canvas.height === expected;
      }, landscape);
    await firstIsLandscape(true);
    await loc('[title="Rotate page 1"]').click();
    await firstIsLandscape(false);
    await mode.selectOption("180");
    await click("Rotate all");
    await check(2);
    await check(3);
    await click("Delete selected");
    await loc("summary").click();
    await click("Restore all");
    await check(2);
    await check(3);
    await click("Delete selected");
    await loc('[aria-label="Position"]').selectOption("end");
    await loc('[aria-label="Page size"]').selectOption("Letter");
    await loc('[aria-label="Orientation"]').selectOption("Landscape");
    await click("Insert blank page");
    assert.deepEqual(await read(await output()), [
      [502, 700, 0],
      [505, 700, 180],
      [501, 700, 180],
      [792, 612, 0],
    ]);
    console.log("organize ok");
    await click("Remove");
    const fifty = await fixture(50);
    const start = Date.now();
    await upload(fifty);
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".sheet canvas:not([hidden])").length >= 6,
    );
    console.log(
      "50 pages, first 6 previews ms",
      Date.now() - start,
      "mounted",
      await loc("canvas").count(),
    );
    assert((await loc("canvas").count()) < 25);
    assert(
      await loc("canvas")
        .first()
        .evaluate((c) =>
          c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height)
            .data.some((v, i) => i % 4 === 0 && v < 150),
        ),
    );
    await loc(".sheet")
      .first()
      .evaluate((el) => {
        const box = el.parentElement.parentElement.parentElement;
        box.scrollTop = box.scrollHeight;
      });
    await page.getByText("Page 50", { exact: true }).waitFor();
    await page
      .getByText("Page 50", { exact: true })
      .locator("..")
      .locator("canvas:visible")
      .waitFor();
    await loc("button.primary").click();
    await click("Cancel");
    assert.equal((await read(await output())).length, 50);
    await page.setViewportSize({ width: 320, height: 680 });
    await page.waitForTimeout(300);
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= 320),
    );
    await click("Remove");
    await page.waitForTimeout(500);
    console.log(
      "remaining workers",
      page.workers().length,
      "network",
      network.slice(0, 5),
    );
    assert.equal(page.workers().length, 0);
    assert(workers.some((url) => url.includes("pdf.worker.min.mjs")));
    assert.deepEqual(network, []);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
