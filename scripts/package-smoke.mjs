import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const npmCli = process.env.npm_execpath;

if (!npmCli) {
  throw new Error("Run this script through an npm script.");
}

const temporaryParent = resolve(repositoryRoot, "node_modules", ".cache");
mkdirSync(temporaryParent, { recursive: true });

const temporaryDirectory = mkdtempSync(
  join(temporaryParent, "guardkit-package-smoke-"),
);

try {
  const consumerDirectory = join(temporaryDirectory, "consumer");
  mkdirSync(consumerDirectory, { recursive: true });

  const packageJson = JSON.parse(
    readFileSync(join(repositoryRoot, "package.json"), "utf8"),
  );

  const packOutput = execFileSync(
    process.execPath,
    [npmCli, "pack", "--json", "--pack-destination", temporaryDirectory],
    {
      cwd: repositoryRoot,
      encoding: "utf8",
    },
  );

  const [packInfo] = JSON.parse(packOutput);

  if (!packInfo?.filename) {
    throw new Error("npm pack did not return a tarball filename.");
  }

  const tarballPath = join(temporaryDirectory, packInfo.filename);
  const relativeTarballPath = relative(consumerDirectory, tarballPath)
    .split(sep)
    .join("/");

  writeFileSync(
    join(consumerDirectory, "package.json"),
    JSON.stringify(
      {
        name: "guardkit-package-smoke-consumer",
        private: true,
        type: "module",
        dependencies: {
          ...packageJson.peerDependencies,
          "@aminkhan92/guardkit": `file:${relativeTarballPath}`,
        },
      },
      null,
      2,
    ),
  );

  execFileSync(
    process.execPath,
    [
      npmCli,
      "install",
      "--prefix",
      consumerDirectory,
      "--no-audit",
      "--no-fund",
    ],
    {
      cwd: repositoryRoot,
      stdio: "inherit",
    },
  );

  const smokeFile = join(consumerDirectory, "smoke.mjs");

  writeFileSync(
    smokeFile,
    `
import * as core from "@aminkhan92/guardkit";
import * as expressAdapter from "@aminkhan92/guardkit/express";
import * as security from "@aminkhan92/guardkit/security";

const checks = [
  ["guardkit", core, ["createLogger", "defineConfig"]],
  [
    "guardkit/express",
    expressAdapter,
    ["validateBody", "authenticateBearerToken", "createUploadMiddleware"],
  ],
  ["guardkit/security", security, ["applySecurity"]],
];

for (const [packageName, exports, requiredNames] of checks) {
  for (const exportName of requiredNames) {
    if (typeof exports[exportName] !== "function") {
      throw new Error(
        \`Expected \${packageName} to export a function named \${exportName}.\`,
      );
    }
  }
}

console.log("Package install and import smoke test passed.");
`,
  );

  execFileSync(process.execPath, [smokeFile], {
    cwd: consumerDirectory,
    stdio: "inherit",
  });
} finally {
  const resolvedParent = resolve(temporaryParent);
  const resolvedTemporaryDirectory = resolve(temporaryDirectory);

  if (!resolvedTemporaryDirectory.startsWith(`${resolvedParent}${sep}`)) {
    throw new Error(
      "Refusing to remove a temporary path outside node_modules/.cache.",
    );
  }

  rmSync(resolvedTemporaryDirectory, { recursive: true, force: true });
}
