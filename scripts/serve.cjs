/* Minimal static file server for the checks (service workers need http). */
const http = require("http");
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon", ".md": "text/markdown; charset=utf-8",
};
// Tests can swap a file's contents (e.g. a newer sw.js) with overrides[path] = "...".
const overrides = {};
function start(port = 0) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      if (overrides[p] != null) {
        res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "text/plain", "Cache-Control": "no-cache" });
        return res.end(overrides[p]);
      }
      const file = path.join(ROOT, path.normalize(p));
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(port, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}
module.exports = { start, ROOT, overrides };
if (require.main === module) start(+process.argv[2] || 8080).then(({ url }) => console.log("Serving", url));
