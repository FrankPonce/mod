// Captures the Mochi (virtual pet) story on the live demo: pirate outfit + Whack-a-Mole.
// Spends up to two builds on Sam (CREEM test credits). Run with NODE_PATH pointing at playwright.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const U = process.env.MOD_URL || "https://modengine-production.up.railway.app";
const OUT = __dirname;
const log = [];
const note = (s) => { console.log(s); log.push(s); };
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + ".png") }).then(() => console.log("shot", n));

async function askAndBuild(p, text, prefix, done) {
  await p.getByLabel("Ask MOD for a feature").click();
  const box = p.getByPlaceholder("e.g. dark mode please");
  await box.click(); await box.pressSequentially(text, { delay: 25 });
  await shot(p, prefix + "-ask");
  const t0 = Date.now();
  await p.keyboard.press("Enter");
  const build = p.getByRole("button", { name: /Build ·|Install ·/ });
  await build.waitFor({ timeout: 45000 });
  await p.waitForTimeout(600);
  note(`${prefix} quote: ${(await build.textContent()).trim()} (${Date.now() - t0} ms)`);
  await shot(p, prefix + "-quote");
  const t1 = Date.now();
  await build.click();
  let i = 0;
  while (Date.now() - t1 < 150000) {
    await shot(p, `${prefix}-building-${String(i++).padStart(2, "0")}`);
    if (await done(p)) break;
    await p.waitForTimeout(1500);
  }
  note(`${prefix} ready after ${Date.now() - t1} ms`);
  await p.waitForTimeout(2500);
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(U + "/pet?as=sam"); await p.waitForTimeout(3000);
  await shot(p, "pet-home");
  try {
    await askAndBuild(p, "give mochi a pirate outfit: hat with skull, eyepatch and a striped shirt", "pet-pirate",
      async (pg) => (await pg.getByText(/pirate|eyepatch|skull/i).count()) > 0 && (await pg.getByText(/is being built|Building|Writing|Research/i).count()) === 0);
    await shot(p, "pet-pirate-done");
    await p.getByRole("button", { name: "Home" }).first().click().catch(() => {});
    await p.waitForTimeout(1500); await shot(p, "pet-pirate-home");
    await p.getByRole("button", { name: "Wardrobe" }).first().click().catch(() => {});
    await p.waitForTimeout(1500); await shot(p, "pet-wardrobe");
  } catch (e) { note("pirate FAIL " + e.message.split("\n")[0]); await shot(p, "pet-pirate-fail"); }
  try {
    await p.getByRole("button", { name: "Home" }).first().click().catch(() => {});
    await askAndBuild(p, "add a whack-a-mole mini game that pays coins", "pet-mole",
      async (pg) => (await pg.getByRole("button", { name: /whack|mole/i }).count()) > 0);
    await shot(p, "pet-mole-done");
    await p.getByRole("button", { name: /whack|mole/i }).first().click();
    await p.waitForTimeout(3000); await shot(p, "pet-mole-game");
  } catch (e) { note("mole FAIL " + e.message.split("\n")[0]); await shot(p, "pet-mole-fail"); }
  await b.close();
  fs.appendFileSync(path.join(OUT, "capture-log.txt"), log.join("\n") + "\n");
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
