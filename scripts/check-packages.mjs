import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const read = path => readFileSync(path, "utf8");
const { version } = JSON.parse(read("package.json"));
const destination = resolve("dist/npm", version);
const consumer = mkdtempSync(join(tmpdir(), "kura-pack-"));
const run = (cmd, args) => execFileSync(cmd, args, { cwd: consumer, stdio: "inherit" });

try {
  mkdirSync(destination, { recursive: true });
  const reports = JSON.parse(execFileSync("npm", [
    "pack", "--workspaces", "--offline", "--ignore-scripts", "--json", "--pack-destination", destination,
  ], { encoding: "utf8" }));
  assert.deepEqual(reports.map(pkg => pkg.name).sort(), ["@kura-icons/react", "@kura-icons/svg"]);

  for (const pkg of reports) {
    const dir = join(consumer, "node_modules", pkg.name);
    mkdirSync(dir, { recursive: true });
    run("tar", ["-xzf", join(destination, pkg.filename), "--strip-components=1", "-C", dir]);
    const metadata = JSON.parse(read(join(dir, "package.json")));
    assert.equal(metadata.version, version);
    assert.equal(metadata.publishConfig.access, "public");
    if (pkg.name === "@kura-icons/svg") {
      assert.equal(metadata.exports["./manifest.sig"], "./manifest.sig");
      assert.ok(metadata.files.includes("manifest.sig"));
    }
    assert.ok(!metadata.private);
    assert.equal(metadata.repository.directory, pkg.name.replace("@kura-icons", "packages"));
    assert.equal(read(join(dir, "LICENSE")), read("LICENSE"));
    assert.ok(read(join(dir, "README.md")).includes(pkg.name));
    for (const file of pkg.files) {
      assert.match(file.path, /^(LICENSE|README\.md|package\.json|catalog\.json|manifest\.json|dist\/[a-zA-Z-]+\.(js|d\.ts|svg))$/);
    }
    console.log(pkg.id, pkg.files.length, "files,", pkg.size, "bytes");
  }
  const manifest = read(join(consumer, "node_modules/@kura-icons/svg/manifest.json"));
  assert.equal(manifest, read("dist/manifest.json"));
  assert.equal(JSON.parse(manifest).version, version);

  // Only development dependencies come from this checkout. The two packages
  // under test must resolve exclusively through their extracted tarballs.
  for (const dep of ["react", "react-dom", "@types"]) {
    symlinkSync(resolve("node_modules", dep), join(consumer, "node_modules", dep), "dir");
  }
  writeFileSync(join(consumer, "package.json"), '{"type":"module"}');
  cpSync("tests", join(consumer, "tests"), { recursive: true });
  run(process.execPath, [resolve("node_modules/typescript/bin/tsc"), "-p", "tests"]);
  const suites = readdirSync("tests").filter(file => file.endsWith(".test.mjs"));
  run(process.execPath, ["--test", ...suites.map(file => join("tests", file))]);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
