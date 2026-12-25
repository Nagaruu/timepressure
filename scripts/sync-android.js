/**
 * Syncs web assets into the Android WebView bundle and verifies SHA-256 parity.
 * Removes stale files (such as deleted assets) from android/app/src/main/assets/web/.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const DEST = path.join(ROOT, "android", "app", "src", "main", "assets", "web");
const SOURCES = ["index.html", "src", "styles", "assets"];

function hashFile(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function collectFiles(targetPath, baseDir, out = []) {
  const stat = fs.statSync(targetPath);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(targetPath)) {
      collectFiles(path.join(targetPath, entry), baseDir, out);
    }
  } else {
    out.push(path.relative(baseDir, targetPath));
  }
  return out;
}

function sync() {
  const expectedFiles = new Set();
  for (const rel of SOURCES) {
    const srcPath = path.join(ROOT, rel);
    if (!fs.existsSync(srcPath)) continue;
    for (const fileRel of collectFiles(srcPath, ROOT)) {
      expectedFiles.add(fileRel);
    }
  }

  let copied = 0;
  let removed = 0;

  for (const fileRel of expectedFiles) {
    const from = path.join(ROOT, fileRel);
    const to = path.join(DEST, fileRel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (!fs.existsSync(to) || hashFile(from) !== hashFile(to)) {
      fs.copyFileSync(from, to);
      copied++;
    }
  }

  if (fs.existsSync(DEST)) {
    for (const fileRel of collectFiles(DEST, DEST)) {
      if (!expectedFiles.has(fileRel)) {
        fs.unlinkSync(path.join(DEST, fileRel));
        removed++;
      }
    }
  }

  // Final parity verification
  for (const fileRel of expectedFiles) {
    const from = path.join(ROOT, fileRel);
    const to = path.join(DEST, fileRel);
    if (!fs.existsSync(to) || hashFile(from) !== hashFile(to)) {
      throw new Error(`Sync mismatch for ${fileRel}`);
    }
  }

  console.log(
    `Android web sync complete: ${expectedFiles.size} files verified (${copied} updated, ${removed} removed).`
  );
}

sync();
