#!/usr/bin/env node
import { buildIcons, outputIcons } from "./icon-library.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function* tokenDeclarations(cssText) {
  const clean = stripCssComments(cssText);
  const re = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = re.exec(clean)) !== null) {
    yield [match[1], match[2].trim()];
  }
}

export function parseTokens(cssText) {
  return new Map(tokenDeclarations(cssText));
}

function scanCssFile(relPath, definedTokens) {
  const absPath = path.join(ROOT, relPath);
  if (!fs.existsSync(absPath)) {
    return { file: relPath, exists: false, hardcodedHex: [], undefinedVars: [], rawLineCount: 0 };
  }
  const raw = fs.readFileSync(absPath, "utf8");
  const lines = raw.split(/\r?\n/);
  const hardcodedHex = [];
  const undefinedVars = [];

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    const stripped = line.replace(/\/\*.*?\*\//g, "");
    if (!stripped.trim() || stripped.trim().startsWith("/*")) return;

    const hexMatches = stripped.match(/#[0-9a-fA-F]{3,8}\b/g);
    if (hexMatches) {
      hexMatches.forEach((hex) => {
        hardcodedHex.push({ line: lineNo, value: hex, snippet: stripped.trim().slice(0, 96) });
      });
    }

    const varRe = /var\((--[a-zA-Z0-9_-]+)/g;
    let vm;
    while ((vm = varRe.exec(stripped)) !== null) {
      const tokenName = vm[1];
      if (!definedTokens.has(tokenName)) {
        undefinedVars.push({ line: lineNo, token: tokenName, snippet: stripped.trim().slice(0, 96) });
      }
    }
  });

  return {
    file: relPath,
    exists: true,
    rawLineCount: lines.length,
    hardcodedHex,
    undefinedVars
  };
}

export function runAudit() {
  const tokensCss = fs.readFileSync(path.join(ROOT, "tokens.css"), "utf8");
  const definedTokens = parseTokens(tokensCss);

  const figmaCssPath = path.join(ROOT, "tokens/figma-tokens.css");
  let figmaCssCount = 0;
  const figmaDefinedSet = new Set();
  if (fs.existsSync(figmaCssPath)) {
    const figmaMap = parseTokens(fs.readFileSync(figmaCssPath, "utf8"));
    figmaCssCount = figmaMap.size;
    for (const [k, v] of figmaMap.entries()) {
      figmaDefinedSet.add(k);
      if (!definedTokens.has(k)) definedTokens.set(k, v);
    }
  }

  const semanticCssPath = path.join(ROOT, "tokens/semantic.css");
  const semanticTokens = new Set();
  const semanticPurityIssues = [];
  if (fs.existsSync(semanticCssPath)) {
    for (const [k, v] of tokenDeclarations(fs.readFileSync(semanticCssPath, "utf8"))) {
      semanticTokens.add(k);
      definedTokens.set(k, v);
      const refMatch = /^var\((--(?:figma|shadow)-[a-zA-Z0-9_-]+)\)$/.exec(v);
      if (!refMatch) {
        semanticPurityIssues.push({ token: k, value: v, reason: "must alias a --figma-* or --shadow-* token" });
      } else if (!figmaDefinedSet.has(refMatch[1])) {
        semanticPurityIssues.push({ token: k, value: v, reason: `target ${refMatch[1]} not found in tokens/figma-tokens.css` });
      }
    }
  }
  const semanticTokenCount = semanticTokens.size;
  if (semanticTokenCount === 0) {
    semanticPurityIssues.push({ reason: "no semantic tokens found in tokens/semantic.css" });
  }

  let figmaMeta = { totalVariables: 0, totalEffectStyles: 0 };
  const figmaSnapPath = path.join(ROOT, "tokens/figma-variables.json");
  if (fs.existsSync(figmaSnapPath)) {
    const snap = JSON.parse(fs.readFileSync(figmaSnapPath, "utf8"));
    figmaMeta = {
      totalVariables: snap.variables ? snap.variables.length : 0,
      totalEffectStyles: snap.effectStyles ? snap.effectStyles.length : 0
    };
  }

  let demoBoundToFigmaCount = 0;
  let figmaDriftCount = 0;
  const w3cPath = path.join(ROOT, "tokens/tokens.json");
  if (fs.existsSync(w3cPath)) {
    try {
      const w3c = JSON.parse(fs.readFileSync(w3cPath, "utf8"));
      demoBoundToFigmaCount = w3c.meta?.demoBoundToFigmaCount ?? 0;
      figmaDriftCount = w3c.meta?.figmaDriftCount ?? 0;
    } catch {
      // ignore if regenerating
    }
  }

  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "components/registry.json"), "utf8"));
  const coreCssRaw = fs.readFileSync(path.join(ROOT, "components/core.css"), "utf8");

  const strictFiles = ["tokens/semantic.css", "components/core.css", "design-system.css"].map((f) => scanCssFile(f, definedTokens));
  const legacyScan = scanCssFile("styles.css", definedTokens);

  const registryChecks = [];
  let registryErrors = 0;

  for (const comp of registry.components) {
    const missingTokens = (comp.tokens || []).filter((t) => !definedTokens.has(t));
    const missingSelectors = (comp.selectors || []).filter((sel) => !coreCssRaw.includes(sel));
    const hasFigma = Boolean(comp.figma && comp.figma.fileKey && comp.figma.url);
    if (missingTokens.length > 0 || missingSelectors.length > 0 || !hasFigma) {
      registryErrors += 1;
    }
    registryChecks.push({
      id: comp.id,
      name: comp.name,
      zhName: comp.zhName,
      selectorCount: (comp.selectors || []).length,
      tokenCount: (comp.tokens || []).length,
      missingTokens,
      missingSelectors,
      hasFigma,
      figmaUrl: comp.figma ? comp.figma.url : null
    });
  }

  let icons;
  try { icons = outputIcons(buildIcons()); }
  catch (error) { icons = {error:error.message}; }
  const agentFiles = [
    "docs/ICONS.md",
    "components/icon-registry.json",
    "components/icon-library.json",
    "icons/figma-pending.json",
    "AGENTS.md",
    ".agents/rules/workbench-design-system.md",
    "docs/DESIGN.md",
    "docs/COMPONENTS.md",
    "tokens/semantic.css",
    "tokens/semantic-export.json",
    "tokens/tokens.json",
    "tokens/figma-tokens.css",
    "tokens/figma-variables.json"
  ];
  const fileStatus = agentFiles.map((f) => {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) return { file: f, exists: false, bytes: 0 };
    const stat = fs.statSync(p);
    return { file: f, exists: true, bytes: stat.size, under24Kb: stat.size <= 24 * 1024 };
  });

  const strictHexCount = strictFiles.reduce((acc, f) => acc + (f.exists ? f.hardcodedHex.length : 0), 0);
  const strictUndefCount = strictFiles.reduce((acc, f) => acc + (f.exists ? f.undefinedVars.length : 0), 0);
  const semanticPurityErrors = semanticPurityIssues.length;
  const passed = !icons.error && strictHexCount === 0 && strictUndefCount === 0 && semanticPurityErrors === 0 && registryErrors === 0;

  const demoBaseTokens = parseTokens(tokensCss).size;
  const report = {
    generatedAt: new Date().toISOString(),
    passed,
    icons,
    summary: {
      totalTokens: demoBaseTokens,
      semanticTokenCount,
      semanticPurityErrors,
      cssTokenWhitelist: definedTokens.size,
      figmaTotalVariables: figmaMeta.totalVariables,
      figmaEffectStyles: figmaMeta.totalEffectStyles,
      figmaCssVarCount: figmaCssCount,
      demoBoundToFigmaCount,
      figmaDriftCount,
      phase1Components: registry.components.length,
      phase2Backlog: (registry.backlog || []).length,
      strictHexCount,
      strictUndefCount,
      registryErrors,
      legacyStylesHexCount: legacyScan.hardcodedHex.length,
      legacyStylesUndefCount: legacyScan.undefinedVars.length
    },
    strictFiles,
    semanticPurityIssues,
    legacyStylesScan: {
      file: legacyScan.file,
      rawLineCount: legacyScan.rawLineCount,
      hardcodedHexCount: legacyScan.hardcodedHex.length,
      undefinedVarsCount: legacyScan.undefinedVars.length,
      sampleHex: legacyScan.hardcodedHex.slice(0, 10)
    },
    registryChecks,
    governanceFiles: fileStatus
  };

  fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "docs/audit-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const report = runAudit();
  console.log("Icons",report.icons);
  console.log("=== 工作台 Design System Audit ===");
  console.log(`Figma variables     : ${report.summary.figmaTotalVariables} (+${report.summary.figmaEffectStyles} effect styles)`);
  console.log(`Semantic tokens.css : ${report.summary.semanticTokenCount} (${report.summary.semanticPurityErrors} purity errors)`);
  console.log(`Demo tokens.css     : ${report.summary.totalTokens} (${report.summary.demoBoundToFigmaCount} bound to Figma, ${report.summary.figmaDriftCount} drift)`);
  console.log(`Phase 1 components  : ${report.summary.phase1Components} (+${report.summary.phase2Backlog} Phase 2 backlog)`);
  console.log(`Strict CSS hex      : ${report.summary.strictHexCount}`);
  console.log(`Strict CSS undef    : ${report.summary.strictUndefCount}`);
  console.log(`Registry checks err : ${report.summary.registryErrors}`);
  console.log(`Legacy styles hex   : ${report.summary.legacyStylesHexCount} (Phase 2 migration telemetry)`);
  console.log(`Result              : ${report.passed ? "PASS" : "FAIL"}`);
  if (!report.passed) {
    for (const f of report.strictFiles) {
      if (f.hardcodedHex.length || f.undefinedVars.length) {
        console.error(`[FAIL] ${f.file}:`, f.hardcodedHex, f.undefinedVars);
      }
    }
    if (report.semanticPurityIssues?.length) {
      console.error("[FAIL] tokens/semantic.css purity:", report.semanticPurityIssues);
    }
    for (const r of report.registryChecks) {
      if (r.missingTokens.length || r.missingSelectors.length || !r.hasFigma) {
        console.error(`[FAIL] registry:${r.id}`, r);
      }
    }
    process.exit(1);
  }
}
