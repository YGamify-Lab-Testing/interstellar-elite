import fs from "node:fs";
import path from "node:path";

const repoBase =
  process.env.PUBLIC_BASE_PATH ?? (process.env.VERCEL ? "" : "/interstellar-elite");
const distDir = path.resolve("dist");
const tiledUniverseSrc = path.resolve("no_blur_universe_system_png_fixed", "assets", "universe");
const tiledUniverseDest = path.join(distDir, "assets", "universe");

if (!fs.existsSync(distDir)) {
  console.error("dist directory not found. Run Expo export first.");
  process.exit(1);
}

if (fs.existsSync(tiledUniverseSrc)) {
  fs.mkdirSync(path.dirname(tiledUniverseDest), { recursive: true });
  fs.cpSync(tiledUniverseSrc, tiledUniverseDest, { recursive: true, force: true });
}

const rewriteRootRelativePaths = (content) => {
  if (!repoBase) return content;
  return content.replace(/(["'])\/(assets|_expo)\//g, `$1${repoBase}/$2/`);
};

const addMobileLandscapeHints = (content) => {
  let next = content.replace(
    /<meta name="viewport" content="[^"]*" \/>/,
    '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />'
  );

  if (!next.includes('name="screen-orientation"')) {
    next = next.replace(
      '</head>',
      '    <meta name="screen-orientation" content="landscape" />\n' +
        '    <meta name="x5-orientation" content="landscape" />\n' +
        '    <meta name="apple-mobile-web-app-capable" content="yes" />\n' +
        '</head>'
    );
  }

  return next;
};

// Use the same uploaded artwork for the web app and iOS home-screen shortcut.
const iconSource = path.resolve("F9DA0C72-3ECE-4572-A635-810E4FBBA815.png");
const iconName = "interstellar-elite-icon.png";
fs.copyFileSync(iconSource, path.join(distDir, iconName));
const iconUrl = `${repoBase}/${iconName}`;
const manifest = {
  id: `${repoBase}/`,
  name: "Interstellar Elite",
  short_name: "Interstellar Elite",
  start_url: `${repoBase}/`,
  scope: `${repoBase}/`,
  display: "standalone",
  orientation: "landscape",
  background_color: "#000008",
  theme_color: "#000008",
  icons: [{ src: iconUrl, sizes: "1254x1254", type: "image/png", purpose: "any" }]
};
fs.writeFileSync(path.join(distDir, "manifest.webmanifest"), JSON.stringify(manifest, null, 2));
const addAppIconLinks = (html) => html.replace("</head>",
  `<link rel="apple-touch-icon" href="${iconUrl}" />\n<link rel="manifest" href="${repoBase}/manifest.webmanifest" />\n<meta name="apple-mobile-web-app-title" content="Interstellar Elite" />\n</head>`
);

const indexPath = path.join(distDir, "index.html");
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, "utf8");
  fs.writeFileSync(indexPath, addAppIconLinks(addMobileLandscapeHints(rewriteRootRelativePaths(html))), "utf8");
}

const webJsDir = path.join(distDir, "_expo", "static", "js", "web");
if (fs.existsSync(webJsDir)) {
  for (const file of fs.readdirSync(webJsDir)) {
    if (!file.endsWith(".js")) continue;
    const filePath = path.join(webJsDir, file);
    const js = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, rewriteRootRelativePaths(js), "utf8");
  }
}

if (repoBase) {
  console.log("Rewrote asset paths for base:", repoBase);
} else {
  console.log("Keeping root-relative asset paths.");
}
