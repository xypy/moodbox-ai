#!/usr/bin/env node

import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { readdir, readFile, stat } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { homedir } from "node:os";

const excludedDirectories = new Set([
  ".git",
  ".next",
  ".turbo",
  "node_modules",
  "Library",
  "Applications",
  "Movies",
  "Music",
  "Pictures",
]);
const maxDepth = 8;
const maxFiles = 60;
const maxFileBytes = 220_000;

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  requireArg(args, "session-id");
  requireArg(args, "upload-token");
  requireArg(args, "target-rule");
  requireArg(args, "upload-url");

  const targetRule = decodeRule(args["target-rule"]);
  const roots = getScanRoots(args.root);
  console.log("MoodBox Agent");
  console.log(`目标目录规则：${targetRule}`);
  console.log(`扫描范围：${roots.join(" / ")}`);

  const files = await scanMarkdownFiles({ roots, targetRule });
  if (!files.length) {
    console.log("没有找到匹配的 Markdown 文件。请确认目录名里包含目标规则，或使用 --root 指定上级目录。");
    return;
  }

  console.log("\n待读取文件列表：");
  files.forEach((file, index) => {
    console.log(`${index + 1}. ${file.path} (${file.content.length} 字符)`);
  });

  const confirmed = args.yes || (await askConsent());
  if (!confirmed) {
    console.log("已取消上传。");
    return;
  }

  if (args["dry-run"]) {
    console.log("dry-run 已开启，没有上传内容。");
    return;
  }

  const response = await fetch(args["upload-url"], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: args["session-id"],
      uploadToken: args["upload-token"],
      files,
    }),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || `上传失败：${response.status}`);
  }

  console.log("\n上传完成。");
  console.log(`报告 ID：${payload.reportId || "demo"}`);
  console.log(`人格符号：${payload.report?.personalitySymbol || "已生成"}`);
  console.log(`情绪天气：${payload.report?.moodWeather || "已生成"}`);
  console.log("回到 MoodBox 用户后台即可查看心理人格报告和情绪盲盒匹配。");
}

function parseArgs(argv) {
  const args = {};

  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;

    const key = item.slice(2);
    if (key === "yes" || key === "dry-run" || key === "help") {
      args[key] = true;
      continue;
    }

    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      args[key] = "";
      continue;
    }

    args[key] = value;
    index += 1;
  }

  return args;
}

function requireArg(args, name) {
  if (!args[name]) {
    throw new Error(`缺少参数 --${name}`);
  }
}

function decodeRule(value) {
  const binary = Buffer.from(value, "base64").toString("binary");
  const encoded = Array.from(binary)
    .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
    .join("");
  return decodeURIComponent(encoded);
}

function getScanRoots(root) {
  const candidates = root
    ? [root]
    : [process.cwd(), join(homedir(), "Desktop"), join(homedir(), "Documents")];
  return [...new Set(candidates.map((candidate) => resolve(candidate)))];
}

async function scanMarkdownFiles({ roots, targetRule }) {
  const normalizedTarget = normalize(targetRule);
  const targetDirectories = [];

  for (const root of roots) {
    await collectTargetDirectories({
      directory: root,
      depth: 0,
      normalizedTarget,
      targetDirectories,
    });
  }

  const uniqueDirectories = [...new Set(targetDirectories)];
  const files = [];
  for (const directory of uniqueDirectories) {
    await collectMarkdownFiles({ directory, files });
    if (files.length >= maxFiles) break;
  }

  return files.slice(0, maxFiles).sort((a, b) => a.path.localeCompare(b.path));
}

async function collectTargetDirectories({ directory, depth, normalizedTarget, targetDirectories }) {
  if (depth > maxDepth) return;

  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  if (normalize(basename(directory)).includes(normalizedTarget)) {
    targetDirectories.push(directory);
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory() || excludedDirectories.has(entry.name)) continue;
    await collectTargetDirectories({
      directory: join(directory, entry.name),
      depth: depth + 1,
      normalizedTarget,
      targetDirectories,
    });
  }
}

async function collectMarkdownFiles({ directory, files }) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name)) {
        await collectMarkdownFiles({ directory: fullPath, files });
      }
      continue;
    }

    if (!/\.(md|mdx)$/i.test(entry.name)) continue;

    const fileStat = await stat(fullPath).catch(() => null);
    if (!fileStat || fileStat.size > maxFileBytes) continue;

    const content = await readFile(fullPath, "utf8").catch(() => "");
    if (!content.trim()) continue;
    files.push({ path: fullPath, content });
    if (files.length >= maxFiles) return;
  }
}

async function askConsent() {
  console.log("\nMoodBox AI 将读取你指定目录下的 Markdown 文档，用于生成本次情绪人格分析报告。");
  console.log("原始内容只用于本次分析，不会公开展示，不会用于其他商业用途。");
  const rl = createInterface({ input, output });
  const answer = await rl.question("确认上传这些 Markdown 内容吗？输入 yes 继续：");
  rl.close();
  return answer.trim().toLowerCase() === "yes";
}

function normalize(value) {
  return value.replace(/\s+/g, "").toLowerCase();
}

function printHelp() {
  console.log(`MoodBox Agent

Usage:
  moodbox-agent --session-id <id> --upload-token <token> --target-rule <base64> --upload-url <url>

Options:
  --root <path>   指定扫描的上级目录，默认扫描当前目录、Desktop 和 Documents
  --yes           跳过交互确认
  --dry-run       只扫描和预览，不上传
`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "MoodBox Agent 执行失败");
  process.exitCode = 1;
});
