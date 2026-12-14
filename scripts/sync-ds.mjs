#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildIcons, outputIcons, catalog } from "./icon-library.mjs";
import { parseTokens, runAudit } from "./audit-ds.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function parseTokensWithComments(cssText) {
  const list = [];
  const lines = cssText.split(/\r?\n/);
  for (const line of lines) {
    const m = /^\s*(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);(?:\s*\/\*\s*(.*?)\s*\*\/)?/.exec(line);
    if (m) {
      list.push({
        name: m[1],
        value: m[2].trim(),
        comment: m[3] ? m[3].trim() : ""
      });
    }
  }
  return list;
}

function classifyDemoToken(name, rawValue) {
  if (/^--neutral-/.test(name)) return { group: "color", sub: "neutral", type: "color", desc: "中性灰阶色板 (0=纯白, 12=深墨黑)" };
  if (/^--blue-brand-/.test(name)) return { group: "color", sub: "brand", type: "color", desc: "品牌主蓝锚点色" };
  if (/^--blue-/.test(name)) return { group: "color", sub: "blue", type: "color", desc: "主品牌蓝色阶 (1=极浅底, 11=深交互蓝)" };
  if (/^--(system-blue|cyan|green|orange)-/.test(name)) return { group: "color", sub: "accent", type: "color", desc: "系统状态及辅助强调色" };
  if (/^--(text|workspace-text)-/.test(name)) return { group: "color", sub: "semantic", type: "color", desc: "语义化文本层级映射" };
  if (/^--(context-preview|design-)/.test(name)) return { group: "color", sub: "surface", type: "color", desc: "特定业务容器表面/光晕色" };
  if (/^--(pingfang|inter|mono)$/.test(name)) return { group: "typography", sub: "family", type: "fontFamily", desc: "字体家族栈" };
  if (/^--weight-/.test(name)) return { group: "typography", sub: "weight", type: "fontWeight", desc: "字重梯度" };
  if (/^--tracking(-|$)/.test(name)) return { group: "typography", sub: "tracking", type: "dimension", desc: "字距" };
  if (/^--font-/.test(name)) return { group: "typography", sub: "size", type: "dimension", desc: "字号规范" };
  if (/^--line-/.test(name)) return { group: "typography", sub: "lineHeight", type: "dimension", desc: "行高规范" };
  if (/^--space-/.test(name)) return { group: "spacing", sub: "scale", type: "dimension", desc: "间距比例尺" };
  if (/^--radius-/.test(name)) return { group: "radius", sub: "scale", type: "dimension", desc: "圆角梯度" };
  if (/^--stroke-/.test(name)) return { group: "border", sub: "stroke", type: "dimension", desc: "描边宽度" };
  if (/^--opacity-/.test(name)) return { group: "opacity", sub: "scale", type: "number", desc: "透明度约束" };
  if (/^--(min-)?(width|height)-/.test(name)) return { group: "sizing", sub: "control", type: "dimension", desc: "控件标准尺寸" };
  return { group: "other", sub: "misc", type: typeof rawValue === "string" && rawValue.startsWith("#") ? "color" : "other", desc: "扩展 Token" };
}

function slugifySegment(str) {
  return String(str)
    .replace(/\+/g, "-plus")
    .replace(/,/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function toFigmaCssVar(v, usedNames) {
  let rawSlug = "";
  const name = v.name;

  if (v.collectionName === "01-Color") {
    const clean = name.replace(/^Colors\//, "");
    rawSlug = "figma-color-" + clean.split("/").map(slugifySegment).filter(Boolean).join("-");
  } else if (v.collectionName === "02-Typography") {
    if (name.startsWith("font family/")) {
      rawSlug = "figma-font-family-" + slugifySegment(name.replace(/^font family\/(?:text-|code-)?/, ""));
    } else if (/^font-size\/(\d+)\/font-size$/.test(name)) {
      rawSlug = "figma-font-size-" + RegExp.$1;
    } else if (/^font-size\/(\d+)\/line-height$/.test(name)) {
      rawSlug = "figma-line-height-" + RegExp.$1;
    } else if (name.startsWith("font-weight/")) {
      rawSlug = "figma-font-weight-" + slugifySegment(name.replace(/^font-weight\//, ""));
    } else if (name.startsWith("letter-spacing/")) {
      rawSlug = "figma-letter-spacing-" + slugifySegment(name.replace(/^letter-spacing\//, "").replace(/-letter-spacing$/, ""));
    } else {
      rawSlug = "figma-type-" + name.split("/").map(slugifySegment).filter(Boolean).join("-");
    }
  } else if (v.collectionName === "03-Layout") {
    const parts = name.split("/");
    const tail = slugifySegment(parts[parts.length - 1]);
    if (parts[0] === "line-height") rawSlug = "figma-layout-" + tail;
    else rawSlug = "figma-" + tail;
  } else if (v.collectionName === "04-Style") {
    if (name === "待办汇总") {
      rawSlug = "figma-style-todo-summary";
    } else if (name.startsWith("radius/")) {
      rawSlug = "figma-radius-" + slugifySegment(name.replace(/^radius\/(?:radius-|rounded-)?/, ""));
    } else if (name.startsWith("opacity/")) {
      rawSlug = "figma-opacity-" + slugifySegment(name.replace(/^opacity\/opacity-/, ""));
    } else if (name.startsWith("stroke/")) {
      rawSlug = "figma-stroke-" + slugifySegment(name.replace(/^stroke\/stroke-/, ""));
    } else if (name.startsWith("blur/")) {
      rawSlug = "figma-blur-" + slugifySegment(name.replace(/^blur\/blur-/, ""));
    } else if (name.startsWith("shadow/")) {
      const last = slugifySegment(name.split("/").pop());
      const mid = slugifySegment(name.split("/")[1] || "");
      rawSlug = "figma-" + (last.startsWith("shadow-") ? `${mid}-${last.replace(/^shadow-/, "")}` : `${mid}-${last}`);
    } else {
      rawSlug = "figma-style-" + name.split("/").map(slugifySegment).filter(Boolean).join("-");
    }
  } else {
    rawSlug = "figma-" + name.split("/").map(slugifySegment).filter(Boolean).join("-");
  }

  let candidate = `--${rawSlug || "figma-var"}`;
  let n = 2;
  while (usedNames.has(candidate)) {
    candidate = `--${rawSlug}-${n++}`;
  }
  usedNames.add(candidate);
  return candidate;
}

function formatFigmaValueForCss(v, modeName) {
  const modeKeys = Object.keys(v.values || {});
  const raw = modeName && v.values[modeName] !== undefined ? v.values[modeName] : v.values[modeKeys[0]];
  if (v.resolvedType === "COLOR") return String(raw);
  if (v.resolvedType === "BOOLEAN") return raw ? "1" : "0";
  if (v.resolvedType === "STRING") return `"${String(raw).replace(/"/g, '\\"')}"`;
  // FLOAT
  if (v.name.startsWith("font-weight/")) return String(raw);
  if (v.name.startsWith("opacity/")) return `${raw}%`;
  return `${raw}px`;
}

function inferW3CType(v) {
  if (v.resolvedType === "COLOR") return "color";
  if (v.resolvedType === "BOOLEAN") return "boolean";
  if (v.resolvedType === "STRING") return "fontFamily";
  if (v.name.startsWith("font-weight/")) return "fontWeight";
  if (v.name.startsWith("opacity/")) return "number";
  return "dimension";
}

function effectStyleToCssVar(style) {
  const slug = slugifySegment(style.name.replace(/^Shadow\//, "").replace(/\s+Shadow$/i, ""));
  return `--shadow-${slug}`;
}

function normalizeCmp(val) {
  return String(val).trim().toLowerCase().replace(/\s+/g, " ");
}

function buildFigmaTokensOutputs(snap, demoTokenList) {
  const demoByComment = new Map();
  for (const t of demoTokenList) {
    if (t.comment) demoByComment.set(t.comment, t);
  }

  const usedCssNames = new Set();
  const demoBoundItems = [];
  const driftItems = [];

  const enrichedVars = (snap.variables || []).map((v) => {
    const cssVar = toFigmaCssVar(v, usedCssNames);
    const defaultMode = v.collectionName === "01-Color" ? "Light" : Object.keys(v.values || {})[0];
    const lightCss = formatFigmaValueForCss(v, defaultMode);
    const darkCss = v.values && v.values.Dark !== undefined ? formatFigmaValueForCss(v, "Dark") : null;

    const bound = demoByComment.get(v.name) || null;
    const boundCssVar = bound ? bound.name : null;
    const boundInDemo = Boolean(bound);
    let hasDrift = false;
    if (bound && normalizeCmp(bound.value) !== normalizeCmp(lightCss)) {
      hasDrift = true;
      driftItems.push({
        figmaName: v.name,
        figmaId: v.id,
        figmaLight: lightCss,
        demoCssVar: bound.name,
        demoValue: bound.value
      });
    }
    if (bound) {
      demoBoundItems.push({
        demoCssVar: bound.name,
        figmaId: v.id,
        figmaName: v.name
      });
    }

    const segs = v.name.split("/");
    const subGroup =
      v.collectionName === "01-Color"
        ? segs[1] === "Overlays" || segs[1] === "Base"
          ? `${segs[1]}/${segs[2] || ""}`
          : segs[1] || "Other"
        : segs[0] || "Other";

    return {
      id: v.id,
      collectionId: v.collectionId,
      collectionName: v.collectionName,
      subGroup,
      name: v.name,
      resolvedType: v.resolvedType,
      cssVar,
      boundCssVar,
      boundInDemo,
      hasDrift,
      values: {
        default: lightCss,
        ...(darkCss !== null ? { dark: darkCss } : {})
      },
      rawValues: v.values,
      aliases: v.aliases || null
    };
  });

  const effectStyles = (snap.effectStyles || []).map((s) => ({
    ...s,
    cssVar: effectStyleToCssVar(s)
  }));

  // Render tokens/figma-tokens.css
  const lightLines = [];
  const darkLines = [];
  let lastCol = "";
  for (const v of enrichedVars) {
    if (v.collectionName !== lastCol) {
      lightLines.push(`\n  /* === ${v.collectionName} === */`);
      lastCol = v.collectionName;
    }
    lightLines.push(`  ${v.cssVar}: ${v.values.default}; /* ${v.name} [${v.id}] */`);
    if (v.values.dark !== undefined && v.values.dark !== v.values.default) {
      darkLines.push(`  ${v.cssVar}: ${v.values.dark}; /* ${v.name} */`);
    }
  }
  lightLines.push(`\n  /* === Effect Styles (Shadows) === */`);
  for (const s of effectStyles) {
    lightLines.push(`  ${s.cssVar}: ${s.cssShadow}; /* ${s.name} [${s.id}] */`);
  }

  const figmaTokensCss =
    `/* ==========================================================================\n` +
    `   Auto-generated from Figma File: ${snap.meta?.fileName || "工作台 demo"} (${snap.meta?.fileKey || ""})\n` +
    `   Total Variables: ${enrichedVars.length} | Effect Styles: ${effectStyles.length}\n` +
    `   DO NOT EDIT MANUALLY. Refresh via Figma MCP + node scripts/sync-ds.mjs\n` +
    `   ========================================================================== */\n` +
    `:root {${lightLines.join("\n")}\n}\n\n` +
    `[data-theme="dark"] {\n${darkLines.join("\n")}\n}\n`;

  return {
    variables: enrichedVars,
    effectStyles,
    demoBoundCount: demoBoundItems.length,
    driftItems,
    figmaTokensCss
  };
}

function parseSemanticCss(cssText, figmaData, snapMeta) {
  const figmaByCss = new Map(figmaData.variables.map((v) => [v.cssVar, v]));
  const shadowByCss = new Map(figmaData.effectStyles.map((s) => [s.cssVar, s]));
  const groups = [];
  const tokens = [];
  let currentGroup = { id: "general", title: "General · 通用语义", description: "" };

  const lines = cssText.split(/\r?\n/);
  for (const line of lines) {
    const gm = /\/\*\s*@group\s+([^|]+)\|([^|]+)\|([^*]*)\*\//.exec(line);
    if (gm) {
      currentGroup = {
        id: gm[1].trim(),
        title: gm[2].trim(),
        description: gm[3].trim(),
        tokens: []
      };
      groups.push(currentGroup);
      continue;
    }

    const tm = /^\s*(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);(?:\s*\/\*\s*(.*?)\s*\*\/)?/.exec(line);
    if (!tm) continue;

    const cssVar = tm[1];
    const rawValue = tm[2].trim();
    const usage = tm[3] ? tm[3].trim() : "";
    const refMatch = /^var\((--[a-zA-Z0-9_-]+)\)$/.exec(rawValue);
    const aliasCssVar = refMatch ? refMatch[1] : null;
    const figmaVar = aliasCssVar ? figmaByCss.get(aliasCssVar) || null : null;
    const shadowStyle = aliasCssVar ? shadowByCss.get(aliasCssVar) || null : null;

    const figmaSemanticName = cssVar.replace(/^--/, "").replace(/-/g, "/");
    let resolvedType = "OTHER";
    let lightValue = rawValue;
    let darkValue = null;
    let aliasKind = "raw";
    let aliasFigmaName = null;
    let aliasVariableId = null;
    let aliasStyleId = null;
    let aliasCollection = null;

    if (figmaVar) {
      resolvedType = figmaVar.resolvedType;
      lightValue = figmaVar.values.default;
      darkValue = figmaVar.values.dark !== undefined ? figmaVar.values.dark : figmaVar.values.default;
      aliasKind = "variable";
      aliasFigmaName = figmaVar.name;
      aliasVariableId = figmaVar.id;
      aliasCollection = figmaVar.collectionName;
    } else if (shadowStyle) {
      resolvedType = "SHADOW";
      lightValue = shadowStyle.cssShadow;
      darkValue = shadowStyle.cssShadow;
      aliasKind = "effectStyle";
      aliasFigmaName = shadowStyle.name;
      aliasStyleId = shadowStyle.id;
      aliasCollection = "Effect Styles";
    }

    const item = {
      cssVar,
      figmaSemanticName,
      groupId: currentGroup.id,
      groupTitle: currentGroup.title,
      usage,
      rawValue,
      aliasCssVar,
      aliasKind,
      aliasFigmaName,
      aliasVariableId,
      aliasStyleId,
      aliasCollection,
      resolvedType,
      lightValue,
      darkValue
    };

    tokens.push(item);
    if (!groups.length) {
      currentGroup.tokens = [];
      groups.push(currentGroup);
    }
    currentGroup.tokens.push(item);
  }

  const exportJson = {
    $schema: "https://tr.designtokens.org/format/",
    meta: {
      purpose: "InfOne SDLC Workbench Semantic Tokens (Code-First SSOT -> Figma 05-Semantic Collection Write-Back Payload)",
      targetFigmaFileKey: snapMeta?.fileKey || "cNZuY3R4Dr26HE2AQgr29N",
      targetCollectionName: "05-Semantic",
      modes: ["Light", "Dark"],
      totalSemanticTokens: tokens.length,
      variableBoundCount: tokens.filter((t) => t.aliasKind === "variable").length,
      effectStyleBoundCount: tokens.filter((t) => t.aliasKind === "effectStyle").length
    },
    groups: groups.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      count: g.tokens.length
    })),
    tokens: tokens.map((t) => ({
      cssVar: t.cssVar,
      figmaSemanticName: t.figmaSemanticName,
      group: t.groupId,
      resolvedType: t.resolvedType,
      usage: t.usage,
      aliasCssVar: t.aliasCssVar,
      aliasFigmaName: t.aliasFigmaName,
      ...(t.aliasVariableId ? { aliasVariableId: t.aliasVariableId } : {}),
      ...(t.aliasStyleId ? { aliasStyleId: t.aliasStyleId } : {}),
      lightValue: t.lightValue,
      darkValue: t.darkValue
    }))
  };

  return { groups, tokens, exportJson };
}

function buildW3CTokens(demoTokenList, figmaData, semanticData) {
  const figmaByName = new Map(figmaData.variables.map((v) => [v.name, v]));

  const root = {
    $schema: "https://tr.designtokens.org/format/",
    meta: {
      source: "tokens/figma-variables.json + tokens/semantic.css + tokens.css",
      figmaFileKey: "cNZuY3R4Dr26HE2AQgr29N",
      figmaVariablesCount: figmaData.variables.length,
      figmaEffectStylesCount: figmaData.effectStyles.length,
      semanticTokensCount: semanticData.tokens.length,
      demoTokensCount: demoTokenList.length,
      demoBoundToFigmaCount: figmaData.demoBoundCount,
      figmaDriftCount: figmaData.driftItems.length
    },
    semantic: {},
    figmaCollections: {},
    shadows: {},
    demoDirect: {}
  };

  for (const s of semanticData.tokens) {
    if (!root.semantic[s.groupId]) root.semantic[s.groupId] = {};
    root.semantic[s.groupId][s.cssVar.replace(/^--/, "")] = {
      $value: s.lightValue,
      $type: s.resolvedType === "COLOR" ? "color" : s.resolvedType === "SHADOW" ? "shadow" : "dimension",
      $description: s.usage,
      $extensions: {
        "com.figma": {
          targetCollection: "05-Semantic",
          figmaSemanticName: s.figmaSemanticName,
          cssVar: s.cssVar,
          aliasCssVar: s.aliasCssVar,
          aliasFigmaName: s.aliasFigmaName,
          ...(s.aliasVariableId ? { aliasVariableId: s.aliasVariableId } : {}),
          ...(s.aliasStyleId ? { aliasStyleId: s.aliasStyleId } : {}),
          ...(s.darkValue && s.darkValue !== s.lightValue ? { darkValue: s.darkValue } : {})
        }
      }
    };
  }

  for (const v of figmaData.variables) {
    if (!root.figmaCollections[v.collectionName]) root.figmaCollections[v.collectionName] = {};
    const segments = v.name.split("/");
    let cursor = root.figmaCollections[v.collectionName];
    for (let i = 0; i < segments.length - 1; i++) {
      const seg = segments[i];
      if (!cursor[seg] || typeof cursor[seg] !== "object" || "$value" in cursor[seg]) {
        cursor[seg] = {};
      }
      cursor = cursor[seg];
    }
    const leaf = segments[segments.length - 1];
    cursor[leaf] = {
      $value: v.values.default,
      $type: inferW3CType(v),
      $extensions: {
        "com.figma": {
          variableId: v.id,
          collectionName: v.collectionName,
          figmaName: v.name,
          cssVar: v.cssVar,
          boundCssVar: v.boundCssVar,
          boundInDemo: v.boundInDemo,
          ...(v.values.dark !== undefined ? { darkValue: v.values.dark } : {})
        }
      }
    };
  }

  for (const s of figmaData.effectStyles) {
    root.shadows[s.cssVar.replace(/^--/, "")] = {
      $value: s.cssShadow,
      $type: "shadow",
      $extensions: {
        "com.figma": {
          styleId: s.id,
          figmaName: s.name,
          cssVar: s.cssVar
        }
      }
    };
  }

  const demoFlat = demoTokenList.map((t) => {
    const info = classifyDemoToken(t.name, t.value);
    const matchedFigma = t.comment ? figmaByName.get(t.comment) : null;
    if (!matchedFigma) {
      root.demoDirect[t.name.replace(/^--/, "")] = {
        $value: t.value,
        $type: info.type,
        $description: `${info.desc}${t.comment ? ` (${t.comment})` : ""}`
      };
    }
    return {
      name: t.name,
      value: t.value,
      group: info.group,
      sub: info.sub,
      type: info.type,
      description: info.desc,
      figmaId: matchedFigma ? matchedFigma.id : null,
      figmaName: matchedFigma ? matchedFigma.name : (t.comment || null),
      figmaCssVar: matchedFigma ? matchedFigma.cssVar : null,
      darkValue: matchedFigma && matchedFigma.values.dark !== undefined ? matchedFigma.values.dark : null
    };
  });

  return { tree: root, flat: demoFlat };
}

function renderDesignMd(registry, snap, figmaData, demoFlatTokens, semanticData) {
  const collectionRows = (snap.collections || [])
    .map((c) => {
      const boundInCol = figmaData.variables.filter((v) => v.collectionId === c.id && v.boundInDemo).length;
      return `| \`${c.name}\` | \`${c.id}\` | ${c.modes.map((m) => m.name).join(" / ")} | ${c.variableCount} | ${boundInCol} |`;
    })
    .join("\n");

  const shadowRows = figmaData.effectStyles
    .map((s) => `| \`${s.cssVar}\` | \`${s.name}\` | \`${s.id}\` | \`${s.cssShadow}\` |`)
    .join("\n");

  const semanticSections = semanticData.groups
    .map((g) => {
      const rows = g.tokens
        .map(
          (t) =>
            `| \`${t.cssVar}\` | \`${t.aliasFigmaName || t.aliasCssVar}\` | \`${t.lightValue}\` | ${t.darkValue && t.darkValue !== t.lightValue ? `\`${t.darkValue}\`` : "同浅色"} | ${t.usage} |`
        )
        .join("\n");
      return `### ${g.title} (${g.tokens.length})\n\n${g.description}\n\n| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |\n| :--- | :--- | :--- | :--- | :--- |\n${rows}`;
    })
    .join("\n\n");

  const demoRows = demoFlatTokens
    .map((t) => `| \`${t.name}\` | \`${t.value}\` | ${t.darkValue ? `\`${t.darkValue}\`` : "—"} | ${t.figmaName ? `\`${t.figmaName}\`` : "Demo 扩展"} | ${t.figmaId ? `\`${t.figmaId}\`` : "—"} |`)
    .join("\n");

  const driftNote = figmaData.driftItems.length
    ? `\n> ⚠️ 检测到 ${figmaData.driftItems.length} 项 Demo 覆盖值与 Figma Light 原值存在差异：\n${figmaData.driftItems
        .map((d) => `- \`${d.demoCssVar}\` (Demo: \`${d.demoValue}\` vs Figma \`${d.figmaName}\`: \`${d.figmaLight}\`)`)
        .join("\n")}\n`
    : "\n> ✅ 所有已绑定 Figma 的 Demo Token 值均与 Figma Light 原值 100% 一致（0 Drift）。\n";

  return `# 工作台 Design System 规范 (DESIGN.md)

> 自动生成自 Figma 原语快照 \`tokens/figma-variables.json\`、语义变量层 \`tokens/semantic.css\`、\`tokens.css\` 与 \`components/registry.json\`（Single Source of Truth）。更新规范后运行 \`node scripts/sync-ds.mjs\`。

## 1. 三层 Token 架构与双端治理策略

- **Figma 源文件（Primitive SSOT）**: [${snap.meta?.fileName || "工作台 demo"}](${registry.meta.figma.baseUrl}) (\`fileKey: ${snap.meta?.fileKey || registry.meta.figma.fileKey}\`)
- **全量同步规模**: **${figmaData.variables.length} 个 Figma Primitives** + **${figmaData.effectStyles.length} 个 Effect Styles** + **${semanticData.tokens.length} 个 Semantic Tokens**
- **三层引用链（Vibe Coding 优先用第 2 层）**:
  1. [tokens/figma-tokens.css](../tokens/figma-tokens.css)：全量同步自 Figma 的底层原语（\`--figma-*\` 含 Light/Dark 双 Mode 与 4 个 \`--shadow-*\`），作为唯一原语底座。
  2. **[tokens/semantic.css](../tokens/semantic.css)（首选业务语义层）**：共 **${semanticData.tokens.length} 个语义变量**，按 Surface / Text / Border / Action / Status / Code / Layout 分组，全部通过 \`var(--figma-*)\` 别名映射，自动继承 Light/Dark 双主题且 0 硬编码。
  3. [tokens.css](../tokens.css)：兼容既有 Phase 1 组件的短名映射（共 ${demoFlatTokens.length} 个，其中 ${figmaData.demoBoundCount} 个绑定 Figma）。
  4. [tokens/semantic-export.json](../tokens/semantic-export.json) 与 [tokens/tokens.json](../tokens/tokens.json)：含完整 Figma \`variableId\` 溯源，支持里程碑一键批量回写 Figma \`05-Semantic\` Collection 与 R&D Style Dictionary 接入。

## 2. Semantic Tokens · 业务首选语义变量字典 (${semanticData.tokens.length})

> 💡 **多人 Vibe Coding 铁律**：编写任何新页面与新组件时，优先从本节选用语义变量（如 \`var(--surface-canvas)\`、\`var(--status-attention-fg)\`），禁止在业务页直接猜 \`--neutral-1\` / \`--neutral-2\`。可在 \`design-system.html#foundations\` 切换 Light/Dark 实时预览并一键复制。

${semanticSections}

## 3. Figma 原语变量库集合统计（4 Collections）

| Collection | ID | Modes | Variables | Demo 已绑定 |
| :--- | :--- | :--- | ---: | ---: |
${collectionRows}
${driftNote}
### 3.1 本地阴影样式 Effect Styles (${figmaData.effectStyles.length})

| CSS Variable | Figma Style Name | Style ID | CSS \`box-shadow\` |
| :--- | :--- | :--- | :--- |
${shadowRows}

## 4. 历史兼容短名 Token 字典 (${demoFlatTokens.length})

> 其余 ${figmaData.variables.length - figmaData.demoBoundCount} 个全量 Figma 原语变量均已在 \`tokens/figma-tokens.css\` 中就绪，可在 \`design-system.html#foundations\` 左侧切换到 Figma 原语集合浏览。

| Demo CSS Var | Light / Value | Dark (Figma) | Figma Variable | Variable ID |
| :--- | :--- | :--- | :--- | :--- |
${demoRows}

## 5. R&D 交付与消费方式

1. **直接复用 CSS 层**：按顺序引入 \`tokens/figma-tokens.css\` → \`tokens/semantic.css\` → \`tokens.css\` → \`components/core.css\`；切暗色只需在根容器添加 \`data-theme="dark"\`。
2. **里程碑回写 Figma**：直接读取 \`tokens/semantic-export.json\`，按其中的 \`figmaSemanticName\` 与 \`aliasVariableId\` 批量在 Figma 创建 \`05-Semantic\` Collection。
3. **消费 W3C Tokens**：读取 \`tokens/tokens.json\` 直接接入 Style Dictionary 或组件库工程脚手架，保留完整 Figma \`variableId\` 溯源。
`;
}

function renderComponentsMd(registry) {
  const sections = registry.components.map((c, idx) => {
    const propsRows = (c.props || [])
      .map((p) => `| \`${p.name}\` | \`${p.type}\` | \`${String(p.default)}\` | ${p.options && p.options.length ? p.options.map((o) => `\`${o}\``).join(", ") : "—"} | ${p.description} |`)
      .join("\n");
    const statesRows = (c.states || [])
      .map((s) => `| ${s.name} | \`${s.selectorOrAttr}\` | ${s.visualRule} |`)
      .join("\n");
    const doList = (c.guidelines?.do || []).map((d) => `- ✅ ${d}`).join("\n");
    const dontList = (c.guidelines?.dont || []).map((d) => `- ❌ ${d}`).join("\n");

    return `## ${idx + 1}. ${c.name} (${c.zhName})

- **ID**: \`${c.id}\` | **分类**: ${c.category} | **状态**: \`${c.status}\`
- **Figma 映射**: [${c.figma.nodeName} (\`${c.figma.nodeId}\`)](${c.figma.url})
- **CSS 选择器**: ${c.selectors.map((s) => `\`${s}\``).join(", ")}
- **Demo 使用位置**: ${c.usedIn.join("；")}
- **依赖 Tokens**: ${c.tokens.map((t) => `\`${t}\``).join(", ")}

${c.summary}

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
${propsRows}

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
${statesRows}

### Accessibility (${c.accessibility.wcag})
- **键盘交互**: ${c.accessibility.keyboard.join("；")}
- **ARIA / 语义**: ${c.accessibility.aria.join("；")}
- **对比度**: ${c.accessibility.contrast}

### Do & Don't
${doList}
${dontList}

\`\`\`html
${c.codeSnippet}
\`\`\`
`;
  });

  const backlogRows = (registry.backlog || [])
    .map((b) => `| \`${b.id}\` | ${b.name} (${b.zhName}) | ${b.category} | ${b.currentSelectors.map((s) => `\`${s}\``).join(", ")} | ${b.notes} |`)
    .join("\n");

  return `# 工作台组件规范库 (COMPONENTS.md)

> 自动生成自 \`components/registry.json\`（Phase 1：${registry.components.length} 个核心共享组件；Phase 2 待迁移清单：${(registry.backlog || []).length} 个）。

${sections.join("\n---\n\n")}

---

## Phase 2 待标准化组件清单 (${(registry.backlog || []).length})

| ID | Component | Category | Current Selectors | Notes |
| :--- | :--- | :--- | :--- | :--- |
${backlogRows}
`;
}

function renderAgentsMd(registry, figmaData, semanticData) {
  return `# 工作台 Demo · Agent 协作与前端规范 (AGENTS.md)

> 仅作用于当前目录（工作台 Demo 项目），不会影响外部或其他产品仓库。

## 必须遵守的工程约束

1. **禁止硬编码色值，优先使用语义变量层 (\`tokens/semantic.css\`)**：
   - 新增或修改任何页面/组件样式（\`tokens/semantic.css\`、\`components/core.css\`、\`design-system.css\` 及新页面 CSS）时，**严禁**出现 \`#xxxxxx\` / \`#xxx\` 十六进制字面量。
   - **第一优先级**：从 [tokens/semantic.css](tokens/semantic.css)（共 ${semanticData.tokens.length} 个语义 Token，覆盖 Surface / Text / Border / Action / Status / Code / Layout）按场景用途选用，禁止在业务页面随意猜测 \`--neutral-1\`/\`--neutral-2\`。
   - **第二优先级**：若需扩展新语义变量，只能在 [tokens/semantic.css](tokens/semantic.css) 中映射指向 [tokens/figma-tokens.css](tokens/figma-tokens.css)（含 ${figmaData.variables.length} 个 \`--figma-*\` 原语与 ${figmaData.effectStyles.length} 个 \`--shadow-*\` 阴影），保持 100% Light/Dark 自动继承与 Figma 溯源。
2. **组件单源复用与闭环同步**：
   - 修改已有 Phase 1 组件（${registry.components.map((c) => `\`${c.id}\``).join(", ")}）时，直接修改 [components/core.css](components/core.css)——Demo (\`index.html\`) 与可视化站 (\`design-system.html\`) 会同步生效。
   - 修改任何语义变量、组件变体、Props、Figma 变量或节点映射后，务必运行：
     \`\`\`bash
     node scripts/sync-ds.mjs
     node scripts/audit-ds.mjs
     \`\`\`
3. **安全性与 DOM 构造规范**：
   - 纯静态 Vanilla JS 渲染动态内容时，严禁将未转义数据拼接到 \`innerHTML\`；统一使用 \`document.createElement\` + \`textContent\` 或 \`DOMParser\` + \`document.importNode\` 安全挂载。
4. **无障碍与多态底线**：
   - 纯图标按钮（\`.square-button\`, \`.icon-button\`, \`.ext-action-btn\`）必须提供清晰的 \`aria-label\`。
   - 严禁出现 \`<button>\` 嵌套 \`<button>\`；卡片含独立操作按钮时采用兄弟节点布局（参见 \`extension-card\`）。
5. **Figma 联动与里程碑回写约定**：
   - 每个已纳管组件均在 \`components/registry.json\` 维护 \`figma.fileKey\` (\`${registry.meta.figma.fileKey}\`) 与 \`nodeId\`；全量原语变量快照保存在 \`tokens/figma-variables.json\`；语义层回写清单自动产出在 \`tokens/semantic-export.json\`。
6. **仅面向桌面端（不做移动端适配与验证）**：
   - 工作台 Demo (\`index.html\`) 与设计系统站点 (\`design-system.html\`) 均为桌面端应用，默认**不用于移动端展示**，开发与验证只需聚焦桌面视口（默认 \`1440×900\`）及桌面容器自适应（\`@container\`），无需编写或验证移动端（如 \`390×844\`）适配。
`;
}

function renderProjectRuleMd(registry, figmaData, semanticData) {
  return `---
trigger: always_on
---

# 工作台 Design System 强制约束（项目级规则）

本规则仅对 \`工作台-1207-Demo\` 仓库生效。生成、修改该工作台 UI 或组件时严格执行：

1. **语义变量优先（Semantic First）**：严禁在 \`tokens/semantic.css\`、\`components/core.css\`、\`design-system.css\` 或新页面样式中使用硬编码 Hex 颜色；新增业务 UI 时**必须优先使用 \`tokens/semantic.css\` 中的 ${semanticData.tokens.length} 个语义变量**（\`--surface-*\`、\`--text-*\`、\`--border-*\`、\`--action-*\`、\`--status-*\`、\`--code-*\`、\`--diff-*\`、\`--radius-*\`、\`--gap-*\`、\`--elevation-*\`），需要扩展时仅允许在 \`tokens/semantic.css\` 中别名映射 \`tokens/figma-tokens.css\`（${figmaData.variables.length} 个 Figma 原语 + ${figmaData.effectStyles.length} 个阴影）。
2. **Single Source of Truth**：所有已纳管的 Phase 1 共享组件（${registry.components.map((c) => `\`${c.id}\``).join("、")}）样式归口在 \`components/core.css\`，由 \`index.html\` 与 \`design-system.html\` 共同引用，禁止在 \`styles.css\` 复制一份。
3. **改动即同步校验**：每次修改 \`tokens/semantic.css\`、\`tokens.css\`、\`tokens/figma-variables.json\`、\`components/core.css\` 或 \`components/registry.json\` 后，必须执行 \`node scripts/sync-ds.mjs && node scripts/audit-ds.mjs\` 重新生成文档、\`tokens/semantic-export.json\`、W3C Tokens 与静态包，并确认校验通过（0 硬编码 Hex、0 语义纯度错误、0 未定义 Token）。
4. **文档与可访问性**：遵守 \`docs/COMPONENTS.md\` 中声明的交互状态（如 \`[aria-pressed="true"]\`、\`[data-state="installed"]\`）、键盘可达性及安全 DOM 操作规范（禁止不安全的 \`innerHTML\` 拼接）。
5. **仅面向桌面端**：工作台与设计系统默认只服务桌面端（建议视口 \`1440×900\`），无需做移动端适配与移动端浏览器验证。
`;
}

function main() {
  const icons = buildIcons();
  const iconStats = outputIcons(icons, true);
  const iconDocs = fs.readFileSync(path.join(ROOT,"docs/ICONS.md"),"utf8");
  const tokensCssRaw = fs.readFileSync(path.join(ROOT, "tokens.css"), "utf8");
  const demoTokenList = parseTokensWithComments(tokensCssRaw);
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "components/registry.json"), "utf8"));
  const snapPath = path.join(ROOT, "tokens/figma-variables.json");
  const snap = fs.existsSync(snapPath)
    ? JSON.parse(fs.readFileSync(snapPath, "utf8"))
    : { meta: { fileKey: registry.meta.figma.fileKey, fileName: "工作台 demo" }, collections: [], variables: [], effectStyles: [] };

  const figmaData = buildFigmaTokensOutputs(snap, demoTokenList);
  const semanticCssPath = path.join(ROOT, "tokens/semantic.css");
  const semanticCssRaw = fs.existsSync(semanticCssPath) ? fs.readFileSync(semanticCssPath, "utf8") : "";
  const semanticData = parseSemanticCss(semanticCssRaw, figmaData, snap.meta);
  const { tree: w3cTree, flat: demoFlatTokens } = buildW3CTokens(demoTokenList, figmaData, semanticData);

  fs.mkdirSync(path.join(ROOT, "tokens"), { recursive: true });
  fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
  fs.mkdirSync(path.join(ROOT, ".agents/rules"), { recursive: true });

  fs.writeFileSync(path.join(ROOT, "tokens/figma-tokens.css"), figmaData.figmaTokensCss, "utf8");
  fs.writeFileSync(path.join(ROOT, "tokens/semantic-export.json"), JSON.stringify(semanticData.exportJson, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(ROOT, "tokens/tokens.json"), JSON.stringify(w3cTree, null, 2) + "\n", "utf8");

  const designMd = renderDesignMd(registry, snap, figmaData, demoFlatTokens, semanticData);
  const componentsMd = renderComponentsMd(registry);
  const iconRule = `

## 设计界面时由 Agent 自动选图和入库

每次新增或修改导航、按钮、状态、工具栏等需要图标的界面时主动执行，即使用户没有提到图标。先读[图标流程](docs/ICONS.md)，根据功能、位置、操作或状态及相邻样式判断用途。由 Agent 自行选图、命名、分类、入库并在页面引用。不要让设计师打开管理器、填表、复制命令或选择普通候选。只做咨询、浏览和比稿时不得自动入库。

对确定使用的每个图标运行 \`node scripts/icons.mjs use "用途" --scene "界面位置和状态" --brief\`。先复用同义图形，缺少时从本地 IconPark 选取并自动同步。无直接匹配时由 Agent 搜索、看图并用 --pick 选择，不要停止或随意入库。不合适时按 24 × 24、2 单位圆端点与圆连接、currentColor 自绘，经 check 和 add 入库。保留 IconPark 原生结构与圆角。优先使用稳定业务 ID，候选 ID 可用 ip: 前缀消除歧义。只为选用项生成 SVG，不批量修改图源。用返回的 file 或 SVG 接入所需控件，检查小尺寸和明暗背景并执行审计。禁止直接改生成文件。Figma 关联只填真实节点，未关联见 icons/figma-pending.json。
`;
  const agentsMd = renderAgentsMd(registry, figmaData, semanticData) + iconRule;
  const ruleMd = renderProjectRuleMd(registry, figmaData, semanticData) + iconRule.replace("(docs/ICONS.md)", "(../../docs/ICONS.md)");

  fs.writeFileSync(path.join(ROOT, "docs/DESIGN.md"), designMd, "utf8");
  fs.writeFileSync(path.join(ROOT, "docs/COMPONENTS.md"), componentsMd, "utf8");
  fs.writeFileSync(path.join(ROOT, "AGENTS.md"), agentsMd, "utf8");
  fs.writeFileSync(path.join(ROOT, ".agents/rules/workbench-design-system.md"), ruleMd, "utf8");

  // Run audit after generating tokens & governance files
  const auditReport = runAudit();

  const bundle = {
    generatedAt: new Date().toISOString(),
    meta: registry.meta,
    semanticTokens: {
      groups: semanticData.groups,
      tokens: semanticData.tokens,
      exportJson: semanticData.exportJson
    },
    tokens: {
      tree: w3cTree,
      flat: demoFlatTokens
    },
    figmaTokens: {
      meta: snap.meta,
      collections: snap.collections,
      variables: figmaData.variables,
      effectStyles: figmaData.effectStyles,
      demoBoundCount: figmaData.demoBoundCount,
      driftItems: figmaData.driftItems
    },
    registry,
    icons,
    iconCatalog: catalog,
    docs: {
      "docs/ICONS.md": iconDocs,
      "docs/DESIGN.md": designMd,
      "docs/COMPONENTS.md": componentsMd,
      "AGENTS.md": agentsMd,
      ".agents/rules/workbench-design-system.md": ruleMd
    },
    audit: auditReport
  };

  const bundleContent =
    "// Auto-generated by scripts/sync-ds.mjs — DO NOT EDIT MANUALLY.\n" +
    `window.__WORKBENCH_DS__ = ${JSON.stringify(bundle, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, "components/ds-bundle.js"), bundleContent, "utf8");

  if (!auditReport.passed) throw Error("同步后审计失败，请查看 docs/audit-report.json");
  console.log("Synced successfully:");
  console.log(`- ${icons.list.length} icons + ${iconStats.catalog} IconPark originals (${iconStats.choices} style choices)`);
  console.log(`- tokens/figma-tokens.css (${figmaData.variables.length} Figma vars + ${figmaData.effectStyles.length} shadows)`);
  console.log(`- tokens/semantic-export.json (${semanticData.tokens.length} Semantic tokens across ${semanticData.groups.length} groups, ready for Figma 05-Semantic write-back)`);
  console.log(`- tokens/tokens.json (W3C format; ${figmaData.demoBoundCount}/${demoFlatTokens.length} Demo tokens bound to Figma, ${figmaData.driftItems.length} drift)`);
  console.log("- docs/DESIGN.md, docs/COMPONENTS.md, AGENTS.md, .agents/rules/workbench-design-system.md");
  console.log("- components/ds-bundle.js");
  console.log(`- docs/audit-report.json (passed=${auditReport.passed})`);
}

main();
