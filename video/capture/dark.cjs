// Captures a real dark-mode screen: Mia asks Purr for dark mode, builds it (theme build, test credits) and switches it on.
const { chromium } = require("playwright");
const U = process.env.MOD_URL || "https://modengine-production.up.railway.app";
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  await p.goto(U + "/purr?as=mia"); await p.waitForTimeout(3000);
  await p.screenshot({ path: __dirname + "/dark-before.png" });
  await p.getByLabel("Ask MOD for a feature").click();
  const box = p.getByPlaceholder("e.g. dark mode please"); await box.click(); await box.pressSequentially("dark mode please", { delay: 30 });
  await p.keyboard.press("Enter");
  const build = p.getByRole("button", { name: /Build ·|Install ·/ }); await build.waitFor({ timeout: 45000 });
  console.log("quote:", (await build.textContent()).trim());
  await p.screenshot({ path: __dirname + "/dark-quote.png" });
  const t1 = Date.now(); await build.click();
  const toggle = p.getByRole("button", { name: /dark|theme|moon|light/i });
  await toggle.first().waitFor({ timeout: 120000 }); console.log("ready after", Date.now() - t1, "ms");
  await p.waitForTimeout(2500);
  await p.screenshot({ path: __dirname + "/dark-installed.png" });
  const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  console.log("bg after install:", await bg());
  if (!/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(await bg())) { await toggle.first().click(); await p.waitForTimeout(1500); }
  const opt = p.getByRole("option", { name: /dark/i }).or(p.getByRole("menuitemradio", { name: /dark/i })).or(p.getByRole("button", { name: /^dark/i }));
  if (await opt.count()) { await opt.first().click().catch(() => {}); await p.waitForTimeout(1500); }
  console.log("bg now:", await bg());
  await p.screenshot({ path: __dirname + "/dark-on.png" });
  await b.close();
})().catch((e) => { console.log("FAIL", e.message.split("\n")[0]); process.exit(1); });
