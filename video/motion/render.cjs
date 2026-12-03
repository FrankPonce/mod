// Renders motion/index.html frame by frame to MP4.
// NODE_PATH=<playwright node_modules> node render.cjs [--fps 30] [--from 0] [--to <dur>] [--out ../out/motion.mp4] [--stills 5,20,40]
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(__dirname, "..");
const FPS = +arg("fps", 30);
const OUT = path.resolve(__dirname, arg("out", "../out/motion.mp4"));
const STILLS = arg("stills", "");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".json": "application/json", ".css": "text/css" };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("console", (m) => { if (m.type() !== "log") console.log("[page]", m.text()); });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  await page.goto(`http://127.0.0.1:${port}/motion/index.html`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  const dur = await page.evaluate(() => window.DURATION);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  if (STILLS) {
    for (const s of STILLS.split(",").map(Number)) {
      await page.evaluate((t) => window.renderAt(t), s);
      await page.screenshot({ path: path.join(path.dirname(OUT), `still-${String(s).padStart(5, "0")}.png`) });
    }
    console.log("stills done"); await b.close(); server.close(); return;
  }

  const from = +arg("from", 0), to = +arg("to", dur);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-r", String(FPS), OUT], { stdio: ["pipe", "inherit", "inherit"] });
  const n = Math.round((to - from) * FPS);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    let buf;
    for (let attempt = 0; !buf; attempt++) {
      try {
        await page.evaluate((t) => window.renderAt(t), from + i / FPS);
        buf = await page.screenshot({ type: "jpeg", quality: 92, timeout: 60000 });
      } catch (e) {
        if (attempt >= 3) throw e;
        console.log(`frame ${i}: retry ${attempt + 1} (${String(e.message).slice(0, 80)})`);
        await page.reload(); await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
      }
    }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 150 === 0) console.log(`frame ${i}/${n} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("wrote", OUT, `${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await b.close(); server.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
