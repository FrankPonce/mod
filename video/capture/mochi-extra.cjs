// No-build extra shots of Mochi: outfit on the home screen, Whack-a-Mole mid-round.
const { chromium } = require("playwright");
const U = process.env.MOD_URL || "https://modengine-production.up.railway.app";
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  await p.goto(U + "/pet?as=sam"); await p.waitForTimeout(3500);
  await p.screenshot({ path: __dirname + "/pet-dressed.png" });
  await p.getByRole("button", { name: /Play/ }).first().click().catch(() => {}); await p.waitForTimeout(500);
  await p.screenshot({ path: __dirname + "/pet-dressed-play.png" });
  await p.getByRole("button", { name: /whack|mole/i }).first().click(); await p.waitForTimeout(2500);
  await p.frameLocator("iframe").first().getByRole("button", { name: /Start round/i }).first().click().catch((e) => console.log("start:", e.message.split("\n")[0]));
  await p.waitForTimeout(2600);
  await p.screenshot({ path: __dirname + "/pet-mole-play.png" });
  await b.close();
})();
