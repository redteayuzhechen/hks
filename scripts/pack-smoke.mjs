import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const npmCli = join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
const root = process.cwd();
const packDir = mkdtempSync(join(tmpdir(), "hks-pack-"));
const smokeDir = mkdtempSync(join(tmpdir(), "hks-smoke-"));

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed`);
  }
}

function runNpm(args, cwd) {
  run(process.execPath, [npmCli, ...args], cwd);
}

try {
  for (const workspace of ["@hks/contract", "@hks/tokens", "@hks/ui"]) {
    runNpm(["pack", "-w", workspace, "--pack-destination", packDir], root);
  }
  const tarballs = readdirSync(packDir).filter((name) => name.endsWith(".tgz"));
  runNpm(["init", "-y"], smokeDir);
  runNpm(
    [
      "install",
      "react@19",
      "react-dom@19",
      ...tarballs.map((name) => join(packDir, name)),
    ],
    smokeDir,
  );
  run(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      "import { esimError, isActivationCode } from '@hks/ui'; import { MockEsimAdapter } from '@hks/ui/mock'; if (esimError('NETWORK').code !== 'NETWORK') process.exit(1); if (!isActivationCode('LPA:1$smdp.example.com$HKS-DEMO-01')) process.exit(1); if (typeof MockEsimAdapter !== 'function') process.exit(1);",
    ],
    smokeDir,
  );
  console.log("pack smoke passed");
} finally {
  rmSync(packDir, { recursive: true, force: true });
  rmSync(smokeDir, { recursive: true, force: true });
}
