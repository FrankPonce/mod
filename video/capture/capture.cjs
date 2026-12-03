// Captures phone screens from the live demo for the video.
// Run: NODE_PATH=<dir with playwright>/node_modules node capture.cjs [--no-build]
// Spends one sticker build on Leo (CREEM test credits) unless --no-build.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const U = process.env.MOD_URL || "https://modengine-production.up.railway.app";
const OUT = __dirname;
const NO_BUILD = process.argv.includes("--no-build");
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + ".png") }).then(() => console.log("shot", name));
const log = [];
const note = (s) => { console.log(s); log.push(s); };

async function phone(b, url, name) {
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    recordVideo: { dir: path.join(OUT, "rec", name), size: { width: 390, height: 844 } },
  });
  const p = await ctx.newPage();
  await p.goto(U + url);
  await p.waitForTimeout(2500);
  return p;
}

async function ask(p, text) {
  await p.getByLabel("Ask MOD for a feature").click();
  const box = p.getByPlaceholder("e.g. dark mode please");
  await box.click();
  await box.pressSequentially(text, { delay: 35 });
  return box;
}

(async () => {
  const b = await chromium.launch();
  const leo = await phone(b, "/purr?as=leo", "leo");
  const mia = await phone(b, "/purr?as=mia", "mia");
  const sam = await phone(b, "/palabra?as=sam", "sam");
  await shot(leo, "leo-chat"); await shot(mia, "mia-chat"); await shot(sam, "sam-home");

  // Story 1: cat stickers
  try {
    await ask(leo, "add cat stickers so I can send them to Mia");
    await shot(leo, "leo-ask");
    const t0 = Date.now();
    await leo.keyboard.press("Enter");
    const build = leo.getByRole("button", { name: /Build ·|Install ·/ });
    await build.waitFor({ timeout: 40000 });
    note(`sticker quote: ${(await build.textContent()).trim()} (${Date.now() - t0} ms)`);
    await shot(leo, "leo-quote");
    if (!NO_BUILD) {
      const t1 = Date.now();
      await build.click();
      const tray = leo.locator('[data-slot="composer.tray"] iframe');
      let i = 0;
      while (!(await tray.count()) && Date.now() - t1 < 120000) {
        await shot(leo, `leo-building-${String(i++).padStart(2, "0")}`);
        await leo.waitForTimeout(700);
      }
      note(`sticker tray after ${Date.now() - t1} ms`);
      await leo.waitForTimeout(1500);
      await shot(leo, "leo-tray");
      try { await mia.getByText("gave you").waitFor({ timeout: 15000 }); await shot(mia, "mia-gift"); }
      catch { note("mia gift banner not seen"); await shot(mia, "mia-gift"); }
      await leo.frameLocator('[data-slot="composer.tray"] iframe').locator("button").nth(1).click();
      await mia.locator("img[alt]").first().waitFor({ timeout: 15000 }).catch(() => note("mia sticker not seen"));
      await mia.waitForTimeout(1200);
      await shot(leo, "leo-sent"); await shot(mia, "mia-sticker");
    }
  } catch (e) { note("story1 FAIL " + e.message.split("\n")[0]); await shot(leo, "leo-fail"); }

  // Story 2: Sam's speaking tab + an inherit quote (Leo in Palabra asks; no build)
  try {
    const tab = sam.getByRole("button", { name: /Speaking/i }).or(sam.getByRole("tab", { name: /Speaking/i })).or(sam.getByRole("link", { name: /Speaking/i }));
    await tab.first().click(); await sam.waitForTimeout(2500);
    await shot(sam, "sam-speaking");
  } catch (e) { note("sam speaking FAIL " + e.message.split("\n")[0]); }
  try {
    const lp = await phone(b, "/palabra?as=leo", "leo-palabra");
    await shot(lp, "leo-palabra-home");
    await ask(lp, "I want to practise pronunciation");
    await shot(lp, "leo-palabra-ask");
    await lp.keyboard.press("Enter");
    const q = lp.getByRole("button", { name: /Build ·|Install ·/ });
    await q.waitFor({ timeout: 40000 });
    await lp.waitForTimeout(800);
    note(`pronunciation quote: ${(await q.textContent()).trim()}`);
    await shot(lp, "leo-palabra-quote");
    await lp.context().close();
  } catch (e) { note("inherit quote FAIL " + e.message.split("\n")[0]); }

  // Story 3: Leo's background menu (already installed)
  try {
    await leo.keyboard.press("Escape").catch(() => {});
    await leo.reload(); await leo.waitForTimeout(2500);
    await leo.getByRole("button", { name: /Background/i }).first().click();
    await leo.waitForTimeout(3000);
    await shot(leo, "leo-background");
  } catch (e) { note("background FAIL " + e.message.split("\n")[0]); }

  for (const p of [leo, mia, sam]) await p.context().close();
  await b.close();
  fs.writeFileSync(path.join(OUT, "capture-log.txt"), log.join("\n") + "\n");
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
