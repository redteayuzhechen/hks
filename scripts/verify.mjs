import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";

const npmCli = join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");

function run(args) {
  const result = spawnSync(process.execPath, [npmCli, ...args], { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(["run", "test"]);
run(["run", "typecheck"]);
run(["run", "build"]);
run(["run", "pack:smoke"]);
