// Bundle the numeric tests with esbuild (ships with Remotion) and run them in Node: rig + camera.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
for (const name of ["gait", "camera", "scene"]) {
  await build({ entryPoints: [`tests/${name}.test.ts`], bundle: true, platform: "node", format: "esm", outfile: `out/${name}-tests.mjs`, logLevel: "error" });
  execFileSync(process.execPath, [`out/${name}-tests.mjs`], { stdio: "inherit" });
}
