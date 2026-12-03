// Captures the live marketplace page (desktop) for the economy beat.
const { chromium } = require("playwright");
const U = process.env.MOD_URL || "https://modengine-production.up.railway.app";
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(U + "/market"); await p.waitForTimeout(4000);
  await p.screenshot({ path: __dirname + "/market.png" });
  await p.mouse.wheel(0, 700); await p.waitForTimeout(1200);
  await p.screenshot({ path: __dirname + "/market-2.png" });
  await b.close();
})();
