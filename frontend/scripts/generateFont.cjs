const https = require("https");
const fs = require("fs");
const path = require("path");

const url =
  "https://raw.githubusercontent.com/hungluu/move-to-cocos/master/assets/fonts/THSarabunNew.ttf";

console.log("Downloading THSarabunNew font...");

https.get(url, (res) => {

  // Handle redirect
  if (res.statusCode === 301 || res.statusCode === 302) {
    console.log("Redirecting to:", res.headers.location);
    https.get(res.headers.location, (res2) => {
      const chunks = [];
      res2.on("data", (chunk) => chunks.push(chunk));
      res2.on("end", () => {
        const buffer = Buffer.concat(chunks);
        const base64 = buffer.toString("base64");
        const output = `export const THSarabunNewFont = "${base64}";\n`;
        const outPath = path.join(__dirname, "../src/utils/thaiFont.js");
        fs.writeFileSync(outPath, output);
        console.log("Font saved to src/utils/thaiFont.js");
        console.log("Size:", (output.length / 1024).toFixed(1), "KB");
      });
    });
    return;
  }

  const chunks = [];
  res.on("data", (chunk) => chunks.push(chunk));
  res.on("end", () => {
    const buffer = Buffer.concat(chunks);
    const base64 = buffer.toString("base64");
    const output = `export const THSarabunNewFont = "${base64}";\n`;
    const outPath = path.join(__dirname, "../src/utils/thaiFont.js");
    fs.writeFileSync(outPath, output);
    console.log("Font saved to src/utils/thaiFont.js");
    console.log("Size:", (output.length / 1024).toFixed(1), "KB");
  });
});