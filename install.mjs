#!/usr/bin/env node
// Links this repo's skills into an agent runtime's skills directory.
// Symlinks by default, so `git pull` updates every runtime at once.
// Also prunes stale links: a skill renamed or removed in this repo
// leaves a broken symlink behind in every runtime it was installed to.
// Prune finds and removes those automatically.
//
//   node install.mjs                 # installs to every detected runtime
//   node install.mjs --target claude # one runtime
//   node install.mjs --dir ~/foo     # explicit directory
//   node install.mjs --copy          # copy instead of symlink
//   node install.mjs --force         # replace an unmanaged same-named destination
//   node install.mjs --dry-run       # show what would happen
//   node install.mjs --list          # show known runtimes and their paths

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  cpSync,
  symlinkSync,
  lstatSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve, dirname, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = dirname(fileURLToPath(import.meta.url));
const REAL_REPO = realpathSync(REPO);
const SKILLS = join(REPO, "skills");
const COPY_MARKER = ".enterprise-skills-source.json";

// Runtime skill directories. These move as tools evolve — edit freely,
// or bypass the map entirely with --dir.
const TARGETS = {
  claude: "~/.claude/skills",
  codex: "~/.codex/skills",
  gemini: "~/.gemini/skills",
  opencode: "~/.config/opencode/skill",
  copilot: "~/.config/copilot/skills",
};

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return null;
  const value = args[i + 1];
  if (!value || value.startsWith("--")) {
    console.error(`--${name} requires a value`);
    process.exit(1);
  }
  return value;
};
const has = (name) => args.includes(`--${name}`);
const expand = (p) => (p.startsWith("~") ? join(homedir(), p.slice(1)) : resolve(p));

const canonicalPath = (path) => {
  let existing = path;
  const missing = [];
  while (!existsSync(existing)) {
    const parent = dirname(existing);
    if (parent === existing) break;
    missing.unshift(basename(existing));
    existing = parent;
  }
  return resolve(realpathSync(existing), ...missing);
};

// existsSync follows symlinks, so a broken link reads as absent. Catch those too.
const isLink = (p) => {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
};

// Remove symlinks in `dirPath` that point somewhere inside this repo's
// skills/ tree but whose target no longer exists — leftovers from a skill
// renamed or deleted in this repo (e.g. wayfinder -> pathfinder left a dangling
// `wayfinder` link in every runtime it had been installed to). Never touches
// a link pointing outside this repo, or anything that isn't a symlink —
// so a real directory or an unrelated skill is never at risk.
function pruneStaleLinks(dirPath, dryRun) {
  if (!existsSync(dirPath)) return [];

  let entries;
  try {
    entries = readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }

  const pruned = [];
  for (const entry of entries) {
    const full = join(dirPath, entry.name);
    if (!isLink(full)) continue;

    let target;
    try {
      target = readlinkSync(full);
    } catch {
      continue;
    }
    if (!isAbsolute(target)) target = resolve(dirname(full), target);

    const pointsIntoRepo = target === SKILLS || target.startsWith(SKILLS + sep);
    if (!pointsIntoRepo) continue; // not ours — leave it alone
    if (existsSync(target)) continue; // still resolves — not stale

    pruned.push(entry.name);
    if (!dryRun) rmSync(full, { force: true });
  }
  return pruned;
}

function linkTarget(path) {
  if (!isLink(path)) return null;
  try {
    const target = readlinkSync(path);
    return isAbsolute(target) ? target : resolve(dirname(path), target);
  } catch {
    return null;
  }
}

function managedCopy(path, skillName) {
  try {
    const marker = JSON.parse(readFileSync(join(path, COPY_MARKER), "utf8"));
    return marker.repo === REPO && marker.skill === skillName;
  } catch {
    return false;
  }
}

function managedDestination(path, skillName) {
  const target = linkTarget(path);
  if (target) return target === SKILLS || target.startsWith(SKILLS + sep);
  return managedCopy(path, skillName);
}

function pruneStaleCopies(dirPath, dryRun) {
  if (!existsSync(dirPath)) return [];
  const pruned = [];
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dirPath, entry.name);
    let marker;
    try {
      marker = JSON.parse(readFileSync(join(full, COPY_MARKER), "utf8"));
    } catch {
      continue;
    }
    if (marker.repo !== REPO || existsSync(join(SKILLS, marker.group, marker.skill))) continue;
    pruned.push(entry.name);
    if (!dryRun) rmSync(full, { recursive: true, force: true });
  }
  return pruned;
}

if (has("list")) {
  console.log("Known runtimes:\n");
  for (const [name, path] of Object.entries(TARGETS)) {
    const found = existsSync(dirname(expand(path)));
    console.log(`  ${name.padEnd(10)} ${path}${found ? "" : "   (parent not found)"}`);
  }
  console.log("\nAnything else: --dir <path>");
  process.exit(0);
}

// Every valid skill folder across pipeline/, craft/, meta/.
const skills = [];
const invalid = [];
const seen = new Set();
for (const group of readdirSync(SKILLS, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const groupPath = join(SKILLS, group.name);
  for (const skill of readdirSync(groupPath, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const from = join(groupPath, skill.name);
    const skillFile = join(from, "SKILL.md");
    if (!existsSync(skillFile)) {
      invalid.push(`${group.name}/${skill.name}: missing SKILL.md`);
      continue;
    }
    const body = readFileSync(skillFile, "utf8");
    const declared = body.match(/^---\r?\n[\s\S]*?^name:\s*([^\r\n]+)$/m)?.[1]?.trim();
    if (declared !== skill.name) {
      invalid.push(`${group.name}/${skill.name}: frontmatter name is ${declared ?? "missing"}`);
      continue;
    }
    if (seen.has(skill.name)) {
      invalid.push(`${group.name}/${skill.name}: duplicate skill name`);
      continue;
    }
    seen.add(skill.name);
    skills.push({ name: skill.name, group: group.name, from });
  }
}

if (invalid.length > 0) {
  console.error(`Invalid skill repository:\n  ${invalid.join("\n  ")}`);
  process.exit(1);
}

if (skills.length === 0) {
  console.error("No skills found under ./skills — is this the repo root?");
  process.exit(1);
}

// Resolve which directories to install into.
const dirs = [];
const explicitDir = flag("dir");
const target = flag("target");

if (explicitDir && target) {
  console.error("Use either --dir or --target, not both");
  process.exit(1);
}

if (explicitDir) {
  dirs.push({ name: "custom", path: expand(explicitDir) });
} else if (target) {
  if (!TARGETS[target]) {
    console.error(`Unknown runtime "${target}". Known: ${Object.keys(TARGETS).join(", ")}`);
    process.exit(1);
  }
  dirs.push({ name: target, path: expand(TARGETS[target]) });
} else {
  // Auto-detect: install where the runtime's config directory already exists.
  for (const [name, path] of Object.entries(TARGETS)) {
    const full = expand(path);
    if (existsSync(dirname(full))) dirs.push({ name, path: full });
  }
  if (dirs.length === 0) {
    console.error("No runtimes detected. Use --target <name> or --dir <path>. See --list.");
    process.exit(1);
  }
}

for (const dir of dirs) {
  const canonical = canonicalPath(dir.path);
  if (canonical === REAL_REPO || canonical.startsWith(REAL_REPO + sep)) {
    console.error(`Refusing to install inside the source repository: ${dir.path}`);
    process.exit(1);
  }
}

const dryRun = has("dry-run");
const copy = has("copy");
const force = has("force");
let totalPruned = 0;

const conflicts = [];
for (const { name, path } of dirs) {
  for (const skill of skills) {
    const dest = join(path, skill.name);
    const occupied = existsSync(dest) || isLink(dest);
    if (occupied && !managedDestination(dest, skill.name) && !force) {
      conflicts.push(`${name}: ${dest}`);
    }
  }
}
if (conflicts.length > 0) {
  console.error(
    `Refusing to replace unmanaged skill destinations:\n  ${conflicts.join("\n  ")}\n` +
      "Move them, choose another directory, or rerun with --force.",
  );
  process.exit(1);
}

for (const { name, path } of dirs) {
  console.log(`\n${name} → ${path}`);
  if (!dryRun) mkdirSync(path, { recursive: true });

  for (const skill of skills) {
    const dest = join(path, skill.name);
    const occupied = existsSync(dest) || isLink(dest);
    const action = occupied ? "replace" : "install";

    if (!dryRun) {
      // Only ever removes a path about to be replaced by the same-named skill.
      if (occupied) rmSync(dest, { recursive: true, force: true });
      if (copy) {
        cpSync(skill.from, dest, { recursive: true });
        writeFileSync(
          join(dest, COPY_MARKER),
          `${JSON.stringify({ repo: REPO, group: skill.group, skill: skill.name }, null, 2)}\n`,
        );
      } else {
        symlinkSync(skill.from, dest, "dir");
      }
    }

    console.log(`  ${action.padEnd(8)} ${skill.name}`);
  }

  const stale = [...pruneStaleLinks(path, dryRun), ...pruneStaleCopies(path, dryRun)];
  totalPruned += stale.length;
  for (const staleName of stale) {
    console.log(`  ${"prune".padEnd(8)} ${staleName}  (renamed or removed from the source)`);
  }
}

console.log(
  `\n${dryRun ? "Would install" : "Installed"} ${skills.length} skills to ${dirs.length} runtime(s)` +
    (copy ? " (copied)" : " (symlinked — git pull updates them all)"),
);
if (totalPruned > 0) {
  console.log(
    `${dryRun ? "Would prune" : "Pruned"} ${totalPruned} stale installation entr${totalPruned === 1 ? "y" : "ies"}.`,
  );
}
