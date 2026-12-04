import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { rustCargoToml, rustCase, rustVariants } from "../gratis-lernen/rust-cases.mjs";

const sha256 = value => createHash("sha256").update(value, "utf8").digest("hex");
const tempParent = resolve(tmpdir());
const root = mkdtempSync(join(tempParent, "lernstudio-rust-"));
const env = {
  ...process.env,
  CARGO_HOME: join(root, "cargo-home"),
  CARGO_NET_OFFLINE: "true",
  CARGO_TERM_COLOR: "never",
  RUSTUP_AUTO_INSTALL: "0"
};
const executable = process.platform === "win32" ? "rust-werkstatt.exe" : "rust-werkstatt";

function invoke(program, args, cwd) {
  const result = spawnSync(program, args, {
    cwd, env, encoding: "utf8", windowsHide: true, timeout: 60000
  });
  if (result.error) throw result.error;
  assert.equal(result.signal, null, program + " stopped by signal");
  return result;
}

function version(program, args) {
  const result = invoke(program, args, root);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

function verifyCase(lesson, variant) {
  const example = rustCase(lesson, variant);
  const cwd = join(root, lesson + "-" + variant);
  mkdirSync(join(cwd, "src"), { recursive: true });
  writeFileSync(join(cwd, "Cargo.toml"), rustCargoToml);
  writeFileSync(join(cwd, "src", "main.rs"), example.source);
  const target = join(cwd, "target");
  const binary = join(target, "debug", executable);
  const options = ["--offline", "--quiet", "--target-dir", target];
  const commands = [];

  for (const command of ["check", "build", "run"]) {
    const result = invoke("cargo", [command, ...options], cwd);
    const context = lesson + "/" + variant + " cargo " + command;
    assert.equal(result.status, example.diagnostic ? 101 : 0, context + "\n" + result.stderr);
    assert.equal(result.stdout, command === "run" ? example.stdout : "", context + " stdout");
    const hasExecutable = existsSync(binary);
    assert.equal(hasExecutable, command !== "check" && !example.diagnostic, context + " executable");
    commands.push({ command, exit: result.status, stdout: result.stdout, hasExecutable });
    if (command === "build" && hasExecutable) {
      const built = invoke(binary, [], cwd);
      assert.equal(built.status, 0, built.stderr);
      assert.equal(built.stdout, example.stdout, context + " direct execution");
    }
  }

  let diagnostic = null;
  if (example.diagnostic) {
    const result = invoke("cargo", ["check", ...options, "--message-format=json"], cwd);
    assert.equal(result.status, 101, result.stderr);
    const records = result.stdout.trim().split(/\r?\n/).map(line => JSON.parse(line));
    const codedErrors = records.filter(record =>
      record.reason === "compiler-message" && record.message.level === "error" && record.message.code
    ).map(record => record.message.code.code);
    assert.deepEqual(codedErrors, [example.diagnostic], lesson + "/" + variant + " diagnostic");
    [diagnostic] = codedErrors;
  }
  return { lesson, variant, sourceSha256: sha256(example.source), diagnostic, commands };
}

try {
  const rustc = version("rustc", ["-Vv"]);
  const cargo = version("cargo", ["-V"]);
  const cases = [];
  for (const lesson of [1, 2, 3]) {
    for (const variant of rustVariants(lesson)) cases.push(verifyCase(lesson, variant));
  }
  assert.equal(cases.length, 9);
  console.log(JSON.stringify({ rustc, cargo, manifestSha256: sha256(rustCargoToml), cases }, null, 2));
} finally {
  assert.equal(dirname(root), tempParent);
  rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
