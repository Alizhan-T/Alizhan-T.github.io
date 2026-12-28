import { copyFile, cp, mkdir, readdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";

await rename("dist/index.dev.html", "dist/index.html");

for (const name of ["favicon.svg", ".nojekyll"]) {
  try {
    await cp(name, join("dist", name), { recursive: true });
  } catch {
    // Optional static file may not exist
  }
}

await rm("assets", { recursive: true, force: true });
await mkdir("assets", { recursive: true });

const nextAssets = await readdir("dist/assets");
for (const entry of nextAssets) {
  await cp(join("dist/assets", entry), join("assets", entry), { recursive: true });
}

await rm("projects", { recursive: true, force: true });
try {
  await cp("dist/projects", "projects", { recursive: true });
} catch {
  // Optional projects folder
}

try {
  await copyFile("dist/og.jpg", "og.jpg");
} catch {
  // Optional social preview image
}

await copyFile("dist/index.html", "index.html.next");
await rename("index.html.next", "index.html");
