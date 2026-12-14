// Create a self-contained copy alongside the normal hosted build.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, posix } from "node:path";
function dist(path) {
  return readFileSync(join("dist", path), "utf8");
}
function data(path, type) {
  return (
    "data:" +
    type +
    ";base64," +
    readFileSync(join("dist", path)).toString("base64")
  );
}
const source = dist("index.html");
const jsPath = source.match(/<script[^>]* src="([^"]+)"/)?.[1];
const cssPath = source.match(/<link rel="stylesheet"[^>]* href="([^"]+)"/)?.[1];
if (!jsPath || !cssPath)
  throw Error("Expected one JS module and one CSS asset");
const js = dist(jsPath).replaceAll("</script", "<\\/script");
const css = dist(cssPath).replace(
  /url\(["']?([^"')]+)["']?\)/g,
  (url, relative) => {
    if (relative.startsWith("data:")) return url;
    const p = posix.join(posix.dirname(cssPath), relative);
    const mime = p.endsWith(".webp")
      ? "image/webp"
      : p.endsWith(".woff2")
        ? "font/woff2"
        : p.endsWith(".woff")
          ? "font/woff"
          : null;
    if (!mime) throw Error("Unknown embedded asset " + p);
    return "url(" + data(p, mime) + ")";
  },
);
// React DOM bundles Scheduler. Resolve it from the parent in pnpm's layout.
const require = createRequire(import.meta.url);
const scheduler = createRequire(require.resolve("react-dom")).resolve(
  "scheduler/package.json",
);
const notices = Object.keys(
  JSON.parse(readFileSync("package.json")).dependencies,
).map((name) => {
  const license = readFileSync(join("node_modules", name, "LICENSE"), "utf8");
  return name + "\n" + license;
});
notices.push(
  "scheduler\n" + readFileSync(join(dirname(scheduler), "LICENSE"), "utf8"),
);
const licenses = [
  "Pocket Tracks · Code and original lessons\n" +
    readFileSync("LICENSE", "utf8"),
  ...notices,
].join("\n\n");
writeFileSync("dist/licenses.txt", licenses);
const html = source
  .replace(
    /<script[^>]+src="[^"]+"><\/script>/,
    () => '<script type="module">' + js + "</script>",
  )
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="text/plain" id="licenses">' +
      licenses +
      "</script></body>",
  );
writeFileSync("dist/Pocket-Tracks.html", html);
console.log("Standalone trainer ready in dist/Pocket-Tracks.html");
