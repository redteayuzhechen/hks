import { spawnSync } from "node:child_process";

const steps = [
  ["npm", ["run", "test"]],
  ["npm", ["run", "build"]],
];

for (const [command, args] of steps) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
