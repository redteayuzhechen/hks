import { spawnSync } from "node:child_process";
import { resolveNpmCli } from "./npm-cli.mjs";

const npmCli = resolveNpmCli();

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
