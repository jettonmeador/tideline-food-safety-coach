#!/usr/bin/env node
/* Writes assets/qr-live.svg (and inlines it in manager-guide.html): a QR code for the live app, drawn in currentColor
   so the page's ink token colors it. Run: npm run qr */
const fs = require("fs");
const path = require("path");
const QR = require("qrcode");
const URL = "https://jettonmeador.github.io/tideline-food-safety-coach/";
QR.toString(URL, { type: "svg", errorCorrectionLevel: "M", margin: 0 }, (err, svg) => {
  if (err) throw err;
  svg = svg
    .replace(/<path fill="#ffffff"[^>]*\/>/, "")
    .replace(/stroke="#000000"/, 'stroke="currentColor"')
    .replace("<svg ", '<svg role="img" aria-label="QR code for the Hot and Cold app" ');
  const root = path.join(__dirname, "..");
  fs.writeFileSync(path.join(root, "assets", "qr-live.svg"), svg + "\n");
  // Inline it in the manager guide so it prints in the ink color.
  const guide = path.join(root, "manager-guide.html");
  const html = fs.readFileSync(guide, "utf8")
    .replace(/(<!-- qr:start -->)[\s\S]*?(<!-- qr:end -->)/, `$1\n        ${svg.replace(/<svg /, '<svg class="mg__qr-code" ')}\n        $2`);
  fs.writeFileSync(guide, html);
  console.log("assets/qr-live.svg for", URL);
});
