#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const errors = [];
const skills = [];
const names = new Map();

const directories = (path) =>
  readdirSync(path, { withFileTypes: true }).filter((entry) => entry.isDirectory());

const filesBelow = (path) =>
  readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git") return [];
    const full = join(path, entry.name);
    return entry.isDirectory() ? filesBelow(full) : [full];
  });

for (const group of directories(SKILLS)) {
  for (const entry of directories(join(SKILLS, group.name))) {
    const dir = join(SKILLS, group.name, entry.name);
    const skillFile = join(dir, "SKILL.md");
    if (!existsSync(skillFile)) {
      errors.push(`${group.name}/${entry.name}: missing SKILL.md`);
      continue;
    }

    const text = readFileSync(skillFile, "utf8");
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    if (!frontmatter) {
      errors.push(`${group.name}/${entry.name}: invalid YAML frontmatter fence`);
      continue;
    }

    const name = frontmatter[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const description = frontmatter[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
    const disabled = /^disable-model-invocation:\s*true$/m.test(frontmatter[1]);
    if (name !== entry.name) {
      errors.push(`${group.name}/${entry.name}: frontmatter name is ${name ?? "missing"}`);
    }
    if (!description) {
      errors.push(`${group.name}/${entry.name}: missing description`);
    } else if (!/\bUse (?:when|after|before|at)\b|\bTriggers on\b/.test(description)) {
      errors.push(`${group.name}/${entry.name}: description must state triggering conditions`);
    }
    if (names.has(entry.name)) {
      errors.push(`${group.name}/${entry.name}: duplicate name also used by ${names.get(entry.name)}`);
    } else {
      names.set(entry.name, `${group.name}/${entry.name}`);
    }

    const metadataFile = join(dir, "agents", "openai.yaml");
    if (!existsSync(metadataFile)) {
      errors.push(`${group.name}/${entry.name}: missing agents/openai.yaml`);
    } else {
      const metadata = readFileSync(metadataFile, "utf8");
      if (!/^\s*display_name:\s*.+$/m.test(metadata)) {
        errors.push(`${group.name}/${entry.name}: metadata missing interface.display_name`);
      }
      if (!/^\s*short_description:\s*.+$/m.test(metadata)) {
        errors.push(`${group.name}/${entry.name}: metadata missing interface.short_description`);
      }
      if (disabled && !/^\s*allow_implicit_invocation:\s*false$/m.test(metadata)) {
        errors.push(`${group.name}/${entry.name}: user-invoked skill lacks Codex invocation policy`);
      }
    }
    skills.push({ dir, name: entry.name });
  }
}

for (const skill of skills) {
  for (const file of filesBelow(skill.dir).filter((path) => extname(path) === ".md")) {
    const raw = readFileSync(file, "utf8");
    const prose = raw.replace(/```[\s\S]*?```/g, "");
    for (const match of prose.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1].trim().replace(/^<|>$/g, "");
      if (!target || target.startsWith("#") || /^[a-z]+:/i.test(target)) continue;
      const relative = target.split("#", 1)[0];
      if (relative && !existsSync(resolve(dirname(file), decodeURIComponent(relative)))) {
        errors.push(`${file.slice(ROOT.length + 1)}: broken link ${target}`);
      }
    }
  }
}

for (const file of filesBelow(ROOT).filter((path) =>
  [".md", ".mjs", ".yaml"].includes(extname(path)),
)) {
  if (file === fileURLToPath(import.meta.url)) continue;
  const text = readFileSync(file, "utf8");
  if (/\/wayfinder\b|name:\s*wayfinder\b|pipeline\/wayfinder\b/.test(text)) {
    errors.push(`${file.slice(ROOT.length + 1)}: stale wayfinder invocation reference`);
  }
}

for (const [command, args] of [
  [process.execPath, ["--check", join(ROOT, "install.mjs")]],
  ["bash", ["-n", join(SKILLS, "craft", "diagnosing-bugs", "hitl-loop.template.sh")]],
]) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.status !== 0) {
    errors.push(`${command} ${args.join(" ")} failed: ${(result.stderr || result.stdout).trim()}`);
  }
}

const installer = join(ROOT, "install.mjs");
const runInstaller = (args) =>
  spawnSync(process.execPath, [installer, ...args], { encoding: "utf8" });
const temporaryRoots = [];
try {
  const symlinkDir = mkdtempSync(join(tmpdir(), "enterprise-skills-symlink-"));
  temporaryRoots.push(symlinkDir);
  symlinkSync(join(SKILLS, "pipeline", "wayfinder"), join(symlinkDir, "wayfinder"), "dir");
  const symlinkInstall = runInstaller(["--dir", symlinkDir]);
  const symlinks = readdirSync(symlinkDir).filter((name) =>
    lstatSync(join(symlinkDir, name)).isSymbolicLink(),
  );
  if (
    symlinkInstall.status !== 0 ||
    symlinks.length !== skills.length ||
    !existsSync(join(symlinkDir, "pathfinder")) ||
    existsSync(join(symlinkDir, "wayfinder"))
  ) {
    errors.push(`symlink installer integration failed: ${symlinkInstall.stderr.trim()}`);
  }

  const copyDir = mkdtempSync(join(tmpdir(), "enterprise-skills-copy-"));
  temporaryRoots.push(copyDir);
  const firstCopy = runInstaller(["--copy", "--dir", copyDir]);
  const secondCopy = runInstaller(["--copy", "--dir", copyDir]);
  const copied = readdirSync(copyDir, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  const marked = copied.filter((entry) =>
    existsSync(join(copyDir, entry.name, ".enterprise-skills-source.json")),
  );
  if (
    firstCopy.status !== 0 ||
    secondCopy.status !== 0 ||
    copied.length !== skills.length ||
    marked.length !== skills.length
  ) {
    errors.push(`copy installer integration failed: ${(secondCopy.stderr || firstCopy.stderr).trim()}`);
  }

  const collisionDir = mkdtempSync(join(tmpdir(), "enterprise-skills-collision-"));
  temporaryRoots.push(collisionDir);
  mkdirSync(join(collisionDir, "tdd"));
  const collision = runInstaller(["--dir", collisionDir]);
  if (collision.status === 0 || !collision.stderr.includes("Refusing to replace unmanaged")) {
    errors.push("installer did not reject an unmanaged same-named destination");
  }

  const insideSource = runInstaller(["--dry-run", "--force", "--dir", join(SKILLS, "craft")]);
  if (insideSource.status === 0 || !insideSource.stderr.includes("inside the source repository")) {
    errors.push("installer did not reject a destination inside its source repository");
  }
} finally {
  for (const path of temporaryRoots) rmSync(path, { recursive: true, force: true });
}

if (errors.length > 0) {
  console.error(`Skill validation failed (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

console.log(`Validated ${skills.length} skills: structure, Codex metadata, links, rename references, script syntax, and installer integration.`);
