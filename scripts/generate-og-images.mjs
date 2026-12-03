// Writes a 1200x630 share image into public/og for every page in
// src/data/seo.js. Mastheads are about 2.5:1, which Facebook, LinkedIn and
// Slack crop unpredictably (and some are 3.5MB, past what Twitter fetches).
// Cutting them to 1.91:1 here keeps the crop under our control and the files
// small. Output is gitignored and rebuilt by `npm run images`.
import { mkdirSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { ogImage, ogSources } from "../src/data/seo.js";

const publicDir = new URL("../public/", import.meta.url);
mkdirSync(new URL("og/", publicDir), { recursive: true });

let written = 0;
for (const source of ogSources()) {
  const input = new URL(`.${source}`, publicDir);
  const output = new URL(`.${ogImage(source)}`, publicDir);
  if (!existsSync(input)) {
    console.warn(`og: missing source ${source}`);
    continue;
  }
  // Skip when the crop is newer than its source (delete public/og to force).
  if (existsSync(output) && statSync(output).mtimeMs > statSync(input).mtimeMs) continue;
  await sharp(fileURLToPath(input))
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(fileURLToPath(output));
  written += 1;
}
console.log(`og: ${written} written, ${ogSources().length} total`);
