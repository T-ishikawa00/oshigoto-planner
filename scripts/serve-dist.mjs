import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootArg = process.argv[3] ?? "dist";
const port = Number(process.argv[2] ?? 19120);
const root = path.resolve(rootArg);

const mime = (filename) => {
  if (filename.endsWith(".html")) return "text/html; charset=utf-8";
  if (filename.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (filename.endsWith(".css")) return "text/css; charset=utf-8";
  if (filename.endsWith(".json")) return "application/json; charset=utf-8";
  if (filename.endsWith(".png")) return "image/png";
  if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) return "image/jpeg";
  if (filename.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
};

createServer(async (req, res) => {
  try {
    const pathname = (req.url ?? "/").split("?")[0];
    const safePath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.join(root, safePath);
    const body = await readFile(filePath);
    res.writeHead(200, { "Content-Type": mime(filePath) });
    res.end(body);
  } catch {
    try {
      const fallback = await readFile(path.join(root, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(fallback);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
    }
  }
}).listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Static server running on http://localhost:${port}`);
});
