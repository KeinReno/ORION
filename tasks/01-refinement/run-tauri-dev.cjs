// Launcher for @tauri-apps/cli that bypasses tauri.js argv detection.
// In this environment node is a shim (D:\KIMI\Kimi.exe), so tauri.js
// misdetects argv[0] and passes the shim path to cargo-tauri as a subcommand.
// We require the CLI main module directly with a clean argv.
const path = require("path");
const cliMain = path.join(
  __dirname,
  "..",
  "..",
  "node_modules",
  ".pnpm",
  "@tauri-apps+cli@2.11.4",
  "node_modules",
  "@tauri-apps",
  "cli",
  "main",
);
const cli = require(cliMain);
cli
  .run(["dev"], "node tauri.js")
  .catch((err) => {
    console.error(err && err.message ? err.message : err);
    process.exit(1);
  });
