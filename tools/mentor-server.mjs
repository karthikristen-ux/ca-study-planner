// Mentor server: run it on the mentor's own computer, in this project folder.
//   node tools/mentor-server.mjs        then open http://localhost:5050/#mentor
// It serves the app and lets the Mentor page save plans into mentor/feed.json,
// upload PDFs into mentor/files/, and push them live with git (the live site
// reads mentor/feed.json, so she sees the plan the next time she opens the app).
// It listens on this computer only (127.0.0.1).
import http from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 5050);
const FEED = path.join(ROOT, "mentor", "feed.json");
const FILES = path.join(ROOT, "mentor", "files");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".md": "text/markdown; charset=utf-8", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json" };

const body = (req, max) => new Promise((ok, bad) => { const parts = []; let n = 0;
  req.on("data", (c) => { n += c.length; if (n > max) { bad(new Error("too big")); req.destroy(); } else parts.push(c); });
  req.on("end", () => ok(Buffer.concat(parts))); req.on("error", bad); });
const send = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
const git = (args) => new Promise((ok) => execFile("git", args, { cwd: ROOT }, (err, out, errOut) => ok({ ok: !err, out: String(out || "") + String(errOut || "") })));

async function readFeed() { try { return JSON.parse(await readFile(FEED, "utf8")); } catch { return { v: 1, from: "Kristen", days: {} }; } }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/mentor-api/ping") return send(res, 200, { ok: true, git: (await git(["rev-parse", "--is-inside-work-tree"])).ok });
    if (url.pathname === "/mentor-api/days" && req.method === "POST") {
      const { days } = JSON.parse((await body(req, 4e6)).toString("utf8"));
      if (!days || typeof days !== "object") return send(res, 400, { error: "No days sent." });
      const feed = await readFeed(); feed.days = feed.days || {};
      for (const [d, day] of Object.entries(days)) if (/^\d{4}-\d{2}-\d{2}$/.test(d)) feed.days[d] = day;
      feed.updated = new Date().toISOString();
      await mkdir(path.dirname(FEED), { recursive: true });
      await writeFile(FEED, JSON.stringify(feed, null, 1));
      return send(res, 200, { ok: true, days: Object.keys(days) });
    }
    if (url.pathname === "/mentor-api/file" && req.method === "POST") {
      const raw = decodeURIComponent(req.headers["x-name"] || "file.pdf");
      const safe = Date.now().toString(36) + "-" + raw.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+/, "").slice(-60);
      if (!/\.pdf$/.test(safe)) return send(res, 400, { error: "PDF files only." });
      await mkdir(FILES, { recursive: true });
      await writeFile(path.join(FILES, safe), await body(req, 40e6));
      return send(res, 200, { ok: true, url: "mentor/files/" + safe });
    }
    if (url.pathname === "/mentor-api/push" && req.method === "POST") {
      const a = await git(["add", "mentor"]);
      const c = await git(["commit", "-m", "Plan from Kristen"]);
      if (!c.ok && !/nothing to commit/.test(c.out)) return send(res, 200, { ok: false, error: c.out.slice(0, 300) || a.out.slice(0, 300) });
      const p = await git(["push"]);
      return send(res, 200, p.ok ? { ok: true } : { ok: false, error: p.out.slice(0, 300) });
    }
    // static files
    let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
    if (!file.startsWith(ROOT) || /[\\/]\.(git|env)/.test(file.slice(ROOT.length))) { res.writeHead(403); return res.end(); }
    if ((await stat(file).catch(() => null))?.isDirectory()) file = path.join(file, "index.html");
    const data = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(data);
  } catch (e) {
    if (e && e.code === "ENOENT") { res.writeHead(404); return res.end("Not found"); }
    send(res, 500, { error: String(e && e.message || e) });
  }
});
server.listen(PORT, "127.0.0.1", () => console.log("Mentor server: open http://localhost:" + PORT + "/#mentor  (Ctrl+C to stop)"));
