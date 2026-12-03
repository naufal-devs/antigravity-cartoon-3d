// Bundle tests/gait.test.ts with esbuild (ships with Remotion) and run it in Node.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
await build({ entryPoints: ["tests/gait.test.ts"], bundle: true, platform: "node", format: "esm", outfile: "out/rig-tests.mjs", logLevel: "error" });
execFileSync(process.execPath, ["out/rig-tests.mjs"], { stdio: "inherit" });
