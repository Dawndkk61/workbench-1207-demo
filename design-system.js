/* ==========================================================================
   工作台 Design System · Calm Editorial Workbench UI
   Strict rules:
   - Construct all dynamic DOM safely (createElement + textContent or SVG helpers)
   - Zero raw innerHTML injection
   - Zero hardcoded hex literals inside design-system.css
   ========================================================================== */

(() => {
  const dsData = window.__WORKBENCH_DS__;
  const mainEl = document.getElementById("ds-main");
  const toastEl = document.getElementById("ds-toast");
  const versionEl = document.getElementById("ds-version-pill");
  const figmaGlobalEl = document.getElementById("ds-figma-global");

  if (!dsData || !mainEl) {
    if (mainEl) {
      mainEl.textContent = "未能加载 Design System 数据包 (components/ds-bundle.js)。请运行 node scripts/sync-ds.mjs 后刷新。";
    }
    return;
  }

  const state = {
    topTab: parseHashTab(),
    tokenSearch: "",
    foundSection: "semantic",
    semanticGroup: "all",
    colorMode: "Light",
    boundOnly: false,
    layoutSub: "all",
    compId: dsData.registry.components[0]?.id || "action-button",
    compSubTab: "overview",
    docPath: "docs/DESIGN.md",
    docMode: "rendered",
    playground: {
      "action-button": {
        variant: "ext-detail-cta",
        dataState: "install",
        disabled: false,
        label: "安装"
      },
      "pill-tabs": {
        className: "ext-categories",
        activeIndex: 0
      },
      "permission-card": {
        title: "请求运行命令：node scripts/sync-ds.mjs && node scripts/audit-ds.mjs",
        showChevron: true,
        decision: "待确认"
      },
      "task-card": {
        title: "构建最小闭环组件库与 Agent 规则体系",
        meta: "刚刚 · 6 个核心组件已同步",
        tags: "core.css, tokens.json, DESIGN.md"
      },
      "file-card": {
        containerWidth: 640,
        viewMode: "grid"
      },
      "extension-card": {
        itemIndex: 0,
        actionState: "install",
        badgeType: "official"
      }
    }
  };

  if (versionEl && dsData.meta?.version) {
    versionEl.textContent = `v${dsData.meta.version}`;
  }
  if (figmaGlobalEl && dsData.meta?.figma?.baseUrl) {
    figmaGlobalEl.href = dsData.meta.figma.baseUrl;
  }

  function parseHashTab() {
    const raw = (location.hash || "#foundations").replace(/^#/, "");
    if (["foundations", "components", "icons", "agent-docs", "audit"].includes(raw)) return raw;
    if (raw.startsWith("comp:")) return "components";
    return "foundations";
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") node.className = String(v);
      else if (k === "text") node.textContent = String(v);
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, v === true ? "" : String(v));
    }
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === undefined || child === null || child === false) continue;
      node.appendChild(typeof child === "string" || typeof child === "number" ? document.createTextNode(String(child)) : child);
    }
    return node;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制 ${label}`);
    } catch {
      showToast(`复制失败，请手动选中 ${label}`);
    }
  }

  function clearEl(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function syncNavTabs() {
    document.querySelectorAll("[data-ds-tab]").forEach((a) => {
      const active = a.getAttribute("data-ds-tab") === state.topTab;
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function getExtCatalog() {
    return typeof EXT_CATALOG !== "undefined" && Array.isArray(EXT_CATALOG) ? EXT_CATALOG : [];
  }

  /* ------------------------------------------------------------------------
     Tab 1: Foundations (Two-column workbench + Continuous Color Ramps)
     ------------------------------------------------------------------------ */
  function renderFoundations() {
    const figma = dsData.figmaTokens || { collections: [], variables: [], effectStyles: [], demoBoundCount: 0, driftItems: [] };
    const figmaVars = figma.variables || [];
    const shadows = figma.effectStyles || [];
    const semantic = dsData.semanticTokens || { groups: [], tokens: [], exportJson: null };
    const semanticTokens = semantic.tokens || [];
    const semanticGroups = semantic.groups || [];
    const demoDirectEntries = Object.entries(dsData.tokens?.tree?.demoDirect || {});

    const semanticNav = [
      { id: "semantic", label: "语义变量（首选）", sub: "Semantic Layer", count: semanticTokens.length }
    ];

    const navSections = [
      { id: "01-Color", label: "色彩", sub: "01-Color", count: figmaVars.filter((v) => v.collectionName === "01-Color").length },
      { id: "02-Typography", label: "排版", sub: "02-Typography", count: figmaVars.filter((v) => v.collectionName === "02-Typography").length },
      { id: "03-Layout", label: "布局与间距", sub: "03-Layout", count: figmaVars.filter((v) => v.collectionName === "03-Layout").length },
      { id: "04-Style", label: "圆角与样式", sub: "04-Style", count: figmaVars.filter((v) => v.collectionName === "04-Style").length },
      { id: "shadows", label: "阴影层级", sub: "Effect Styles", count: shadows.length },
      { id: "demoDirect", label: "Demo 扩展", sub: "Direct CSS", count: demoDirectEntries.length }
    ];
    const allNavSections = [...semanticNav, ...navSections];

    const CORE_COLOR_ORDER = [
      "IDE-Neutral",
      "Blue",
      "Blue-brand",
      "Base/SystemBlue",
      "Cyan",
      "Green",
      "Orange",
      "Base/SuccessGreen",
      "Base/WarningYellow",
      "Base/ErrorRed",
      "Overlays/Black",
      "Overlays/White",
      "blackwhite"
    ];

    const rail = el("aside", { class: "ds-rail", "aria-label": "基础规范分类导航" });
    function buildRailBtn(sec) {
      return el(
        "button",
        {
          type: "button",
          class: "ds-rail-item",
          "data-sec-id": sec.id,
          "aria-current": state.foundSection === sec.id ? "true" : "false",
          onClick: () => {
            state.foundSection = sec.id;
            syncRailCurrent();
            updateResults();
          }
        },
        [
          el("span", { class: "ds-rail-item-title", text: sec.label }),
          el("span", { class: "ds-rail-item-meta", text: String(sec.count) })
        ]
      );
    }

    const semanticRailGroup = el("div", { class: "ds-rail-group" }, [
      el("div", { class: "ds-rail-label", text: "业务语义层 (Vibe 首选)" }),
      ...semanticNav.map(buildRailBtn)
    ]);
    const railGroup = el("div", { class: "ds-rail-group" }, [
      el("div", { class: "ds-rail-label", text: "Figma 原语集合 (底座)" }),
      ...navSections.map(buildRailBtn)
    ]);
    rail.appendChild(semanticRailGroup);
    rail.appendChild(railGroup);
    rail.appendChild(
      el("div", { class: "ds-rail-divider" }, [
        el("button", {
          type: "button",
          class: "ds-rail-link",
          text: `查看组件库 (${(dsData.registry.components || []).length}) →`,
          onClick: () => {
            state.topTab = "components";
            location.hash = "components";
            render();
          }
        })
      ])
    );

    function syncRailCurrent() {
      rail.querySelectorAll(".ds-rail-item[data-sec-id]").forEach((btn) => {
        btn.setAttribute("aria-current", btn.getAttribute("data-sec-id") === state.foundSection ? "true" : "false");
      });
    }

    const resultsWrap = el("div", { style: "display:flex; flex-direction:column; gap:32px;" });

    function copyVarRef(v) {
      const targetVar = v.boundCssVar || v.cssVar;
      copyText(`var(${targetVar})`, `${targetVar} (${v.name})`);
    }

    function matchesSearch(v, q) {
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.cssVar.toLowerCase().includes(q) ||
        (v.boundCssVar && v.boundCssVar.toLowerCase().includes(q)) ||
        v.id.toLowerCase().includes(q) ||
        String(v.values?.default || "").toLowerCase().includes(q) ||
        String(v.values?.dark || "").toLowerCase().includes(q)
      );
    }

    function buildRampCard(sub, items) {
      const boundCount = items.filter((i) => i.boundInDemo).length;
      const defaultPick = items.find((i) => i.boundInDemo) || items[Math.floor(items.length / 2)] || items[0];
      let pinnedVar = defaultPick;

      const strip = el("div", { class: "ds-ramp-strip", "data-cols": String(Math.min(14, Math.max(1, items.length))) });

      const inspSwatch = el("span", { class: "ds-ramp-inspector-swatch" });
      const inspPath = el("strong", { class: "ds-mono" });
      const inspVar = el("span", { class: "ds-mono" });
      const inspVal = el("span", { class: "ds-mono" });
      const inspId = el("span", { class: "ds-muted-meta" });

      function updateInspector(v) {
        const activeVal = state.colorMode === "Dark" && v.values.dark !== undefined ? v.values.dark : v.values.default;
        inspSwatch.style.background = activeVal;
        inspPath.textContent = v.name;
        inspVar.textContent = `var(${v.boundCssVar || v.cssVar})`;
        inspVal.textContent =
          v.values.dark && v.values.dark !== v.values.default
            ? `Light ${v.values.default} / Dark ${v.values.dark}`
            : activeVal;
        inspId.textContent = v.id;
      }

      const stopButtons = items.map((v) => {
        const activeVal = state.colorMode === "Dark" && v.values.dark !== undefined ? v.values.dark : v.values.default;
        const swatchFill = el("div", { class: "ds-ramp-swatch-fill" });
        swatchFill.style.background = activeVal;
        const swatchWrap = el(
          "div",
          {
            class: "ds-ramp-swatch",
            "data-overlay-light": v.name.includes("Overlays/White") ? "true" : undefined
          },
          swatchFill
        );
        const stepNum = v.name.split("/").slice(v.subGroup.includes("/") ? 3 : 2).join("/");

        const btn = el(
          "button",
          {
            type: "button",
            class: "ds-ramp-stop",
            "data-active": v.id === pinnedVar.id ? "true" : undefined,
            title: `${v.name} · var(${v.boundCssVar || v.cssVar}) · ${activeVal}`,
            onMouseenter: () => updateInspector(v),
            onFocus: () => updateInspector(v),
            onClick: () => {
              pinnedVar = v;
              stopButtons.forEach((b, idx) => {
                if (items[idx].id === v.id) b.setAttribute("data-active", "true");
                else b.removeAttribute("data-active");
              });
              updateInspector(v);
              copyVarRef(v);
            }
          },
          [
            swatchWrap,
            el("div", { class: "ds-ramp-foot" }, [
              el("span", { class: "ds-ramp-step-label", text: stepNum }),
              v.boundInDemo ? el("span", { class: "ds-bound-dot", title: `已绑定 Demo: ${v.boundCssVar}` }) : null
            ])
          ]
        );
        return btn;
      });

      stopButtons.forEach((b) => strip.appendChild(b));
      strip.addEventListener("mouseleave", () => updateInspector(pinnedVar));
      updateInspector(pinnedVar);

      const inspector = el("div", { class: "ds-ramp-inspector" }, [
        el("div", { class: "ds-ramp-inspector-left" }, [inspSwatch, inspPath, inspVar, inspVal]),
        inspId
      ]);

      const statParts = [`${items.length} 阶`];
      if (boundCount > 0) statParts.push(`${boundCount} 项已绑定 Demo`);

      return el("div", { class: "ds-ramp-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h3", { text: sub }),
          el("span", { class: "ds-section-stat", text: statParts.join(" · ") })
        ]),
        strip,
        inspector
      ]);
    }

    function matchesSemanticSearch(t, q) {
      if (!q) return true;
      return (
        t.cssVar.toLowerCase().includes(q) ||
        t.figmaSemanticName.toLowerCase().includes(q) ||
        (t.usage && t.usage.toLowerCase().includes(q)) ||
        (t.aliasFigmaName && t.aliasFigmaName.toLowerCase().includes(q)) ||
        (t.aliasCssVar && t.aliasCssVar.toLowerCase().includes(q)) ||
        String(t.lightValue || "").toLowerCase().includes(q) ||
        String(t.darkValue || "").toLowerCase().includes(q)
      );
    }

    function renderSemanticSection(q, isGlobalSearch = false) {
      const matched = semanticTokens.filter((t) => matchesSemanticSearch(t, q));
      if (!matched.length) return;

      if (!isGlobalSearch) {
        const previewThemeAttr = state.colorMode === "Dark" ? "dark" : undefined;
        const livePreview = el(
          "div",
          { class: "ds-semantic-preview", "data-theme": previewThemeAttr },
          [
            el("div", { class: "ds-semantic-preview-head" }, [
              el("div", { class: "ds-semantic-preview-title" }, [
                el("strong", { text: `实时语义场景预览（${state.colorMode} 模式）` }),
                el("span", { text: "所有语义变量仅引用 --figma-* 原语，零硬编码自动继承暗色" })
              ]),
              el("div", { class: "ds-semantic-preview-actions" }, [
                el("button", {
                  type: "button",
                  class: "ds-secondary-btn",
                  text: "复制 Figma 回写清单 JSON",
                  onClick: () =>
                    copyText(
                      JSON.stringify(semantic.exportJson || {}, null, 2),
                      "tokens/semantic-export.json"
                    )
                })
              ])
            ]),
            el("div", { class: "ds-semantic-demo-grid" }, [
              el("div", { class: "ds-semantic-demo-card" }, [
                el("div", { class: "ds-semantic-demo-eyebrow", text: "Surface / Text / Border" }),
                el("div", { class: "ds-semantic-demo-h", text: "会话工作区 · 待审批命令" }),
                el("div", { class: "ds-semantic-demo-p", text: "高密度研发页面统一使用 --surface-canvas + --border-default，阻塞决策卡升级为 --border-strong。" }),
                el("div", { class: "ds-semantic-demo-code", text: "$ node scripts/sync-ds.mjs && node scripts/audit-ds.mjs" }),
                el("div", { class: "ds-semantic-demo-btns" }, [
                  el("span", { class: "ds-semantic-pill-btn-sec", text: "拒绝" }),
                  el("span", { class: "ds-semantic-pill-btn-ink", text: "允许一次" }),
                  el("span", { class: "ds-semantic-pill-btn-brand", text: "安装插件" })
                ])
              ]),
              el("div", { class: "ds-semantic-demo-card" }, [
                el("div", { class: "ds-semantic-demo-eyebrow", text: "Status · Agent & SDLC 状态体系" }),
                el("div", { class: "ds-semantic-badges" }, [
                  el("span", { class: "ds-sem-badge", "data-tone": "running", text: "● 工作中 · 云端" }),
                  el("span", { class: "ds-sem-badge", "data-tone": "attention", text: "待审批 · 等你处理" }),
                  el("span", { class: "ds-sem-badge", "data-tone": "success", text: "已合并 · CI 通过" }),
                  el("span", { class: "ds-sem-badge", "data-tone": "danger", text: "必须修 · 严重 Bug" })
                ]),
                el("div", { class: "ds-semantic-diff-box" }, [
                  el("div", { class: "ds-semantic-diff-del", text: "- background: #fafafa; /* 禁止硬编码 */" }),
                  el("div", { class: "ds-semantic-diff-add", text: "+ background: var(--surface-app); /* 语义规范 */" })
                ])
              ])
            ])
          ]
        );
        resultsWrap.appendChild(livePreview);

        const groupTabs = el(
          "div",
          { class: "ds-subtabs", role: "group", "aria-label": "语义分组筛选" },
          [
            { id: "all", label: `全部 (${matched.length})` },
            ...semanticGroups.map((g) => ({
              id: g.id,
              label: `${g.title.split("·")[0].trim()} (${matched.filter((t) => t.groupId === g.id).length})`
            }))
          ].map((item) =>
            el("button", {
              type: "button",
              class: "ds-subtab-btn",
              "data-semantic-group": item.id,
              "aria-pressed": state.semanticGroup === item.id ? "true" : "false",
              text: item.label,
              onClick: () => {
                state.semanticGroup = item.id;
                updateResults();
                resultsWrap.querySelector(`[data-semantic-group="${CSS.escape(item.id)}"]`)?.focus({ preventScroll: true });
              }
            })
          )
        );
        resultsWrap.appendChild(groupTabs);
      }

      const activeGroups = semanticGroups.filter((g) => {
        if (!isGlobalSearch && state.semanticGroup !== "all" && g.id !== state.semanticGroup) return false;
        return matched.some((t) => t.groupId === g.id);
      });

      for (const g of activeGroups) {
        const groupItems = matched.filter((t) => t.groupId === g.id);
        const rows = groupItems.map((t) => {
          const activeVal = state.colorMode === "Dark" && t.darkValue ? t.darkValue : t.lightValue;
          let previewNode = el("span", { class: "ds-mono", text: activeVal });
          if (t.resolvedType === "COLOR") {
            const box = el("span", { class: "ds-sem-swatch" });
            box.style.background = activeVal;
            previewNode = box;
          } else if (t.resolvedType === "SHADOW") {
            const box = el("span", { class: "ds-sem-shadow-chip", text: "Aa" });
            box.style.boxShadow = activeVal;
            previewNode = box;
          } else if (t.cssVar.startsWith("--radius-")) {
            const box = el("span", { class: "ds-radius-box" });
            box.style.borderRadius = activeVal;
            previewNode = box;
          } else if (t.cssVar.startsWith("--gap-")) {
            const bar = el("span", { class: "ds-space-bar" });
            bar.style.width = `${Math.max(4, Math.min(80, parseFloat(activeVal) * 3 || 12))}px`;
            previewNode = bar;
          }

          return el("tr", {}, [
            el("td", {}, [
              el("div", { class: "ds-sem-var-cell" }, [
                previewNode,
                el("div", { class: "ds-sem-var-stack" }, [
                  el("button", {
                    type: "button",
                    class: "ds-table-row-btn",
                    onClick: () => copyText(`var(${t.cssVar})`, `${t.cssVar} (${t.usage})`)
                  }, [el("span", { text: t.cssVar })]),
                  el("span", { class: "ds-muted-meta ds-mono", text: `Figma: 05-Semantic/${t.figmaSemanticName}` })
                ])
              ])
            ]),
            el("td", {}, [
              el("div", { class: "ds-sem-alias-stack" }, [
                el("span", { class: "ds-mono", text: t.aliasFigmaName || t.aliasCssVar || "—" }),
                el("span", {
                  class: "ds-muted-meta ds-mono",
                  text:
                    t.resolvedType === "COLOR" && t.darkValue && t.darkValue !== t.lightValue
                      ? `L ${t.lightValue} / D ${t.darkValue}`
                      : activeVal
                })
              ])
            ]),
            el("td", { class: "ds-sem-usage-cell", text: t.usage })
          ]);
        });

        resultsWrap.appendChild(
          el("section", { class: "ds-section" }, [
            el("div", { class: "ds-section-head" }, [
              el("div", { class: "ds-sem-group-head" }, [
                el("h2", { text: g.title }),
                g.description ? el("p", { class: "ds-muted-meta", text: g.description }) : null
              ]),
              el("span", { class: "ds-section-stat", text: `${groupItems.length} 项 · 点击变量名复制` })
            ]),
            el("div", { class: "ds-table-wrap" }, [
              el("table", { class: "ds-table" }, [
                el("thead", {}, el("tr", {}, [
                  el("th", { text: "语义变量（首选 · 点击复制）" }),
                  el("th", { text: "绑定 Figma 原语 / Light & Dark 值" }),
                  el("th", { text: "适用场景规范" })
                ])),
                el("tbody", {}, rows)
              ])
            ])
          ])
        );
      }
    }

    function renderColorSection(list, forceExpandExtended = false) {
      if (!list.length) return;
      const bySub = new Map();
      for (const v of list) {
        if (!bySub.has(v.subGroup)) bySub.set(v.subGroup, []);
        bySub.get(v.subGroup).push(v);
      }

      const coreSubs = CORE_COLOR_ORDER.filter((s) => bySub.has(s));
      const extraSubs = [...bySub.keys()].filter((s) => !CORE_COLOR_ORDER.includes(s)).sort();

      if (coreSubs.length) {
        resultsWrap.appendChild(
          el("section", { class: "ds-section" }, [
            el("div", { class: "ds-section-head" }, [
              el("h2", { text: `工作台核心色板（${state.colorMode} 模式）` }),
              el("span", { class: "ds-section-stat", text: "蓝点表示已绑定 Demo tokens.css，点击色块复制变量" })
            ]),
            el("div", { class: "ds-ramp-list" }, coreSubs.map((s) => buildRampCard(s, bySub.get(s))))
          ])
        );
      }

      if (extraSubs.length) {
        const extraTotal = extraSubs.reduce((acc, s) => acc + bySub.get(s).length, 0);
        const details = el("details", { class: "ds-more-palettes", open: forceExpandExtended || coreSubs.length === 0 }, [
          el("summary", {}, [
            el("span", { text: `扩展色系词库（${extraSubs.length} 组 · ${extraTotal} 阶）` }),
            el("span", { class: "ds-section-stat", text: "点击展开 / 收起 ▾" })
          ]),
          el("div", { class: "ds-ramp-list" }, extraSubs.map((s) => buildRampCard(s, bySub.get(s))))
        ]);
        resultsWrap.appendChild(details);
      }
    }

    function renderTypographySection(list) {
      if (!list.length) return;
      const rows = list.map((v) => {
        const val = v.values.default;
        const preview = el("span", { text: "工作台 Typography AaBb 1234" });
        if (v.name.startsWith("font-size/") && v.name.endsWith("/font-size")) {
          preview.style.fontSize = `min(${val}, 28px)`;
          preview.style.lineHeight = "1.3";
        } else if (v.name.startsWith("font-weight/")) {
          preview.style.fontWeight = val;
        } else if (v.name.startsWith("font family/")) {
          preview.style.fontFamily = val;
        } else if (v.name.startsWith("letter-spacing/")) {
          preview.style.letterSpacing = val;
        }

        return el("tr", {}, [
          el("td", {}, [
            el("button", { type: "button", class: "ds-table-row-btn", onClick: () => copyVarRef(v) }, [
              el("span", { text: v.boundCssVar || v.cssVar }),
              v.boundInDemo ? el("span", { class: "ds-bound-dot", title: "已绑定 Demo" }) : null
            ])
          ]),
          el("td", { class: "ds-mono", text: v.name }),
          el("td", { class: "ds-mono", text: val }),
          el("td", {}, preview)
        ]);
      });

      resultsWrap.appendChild(
        el("section", { class: "ds-section" }, [
          el("div", { class: "ds-section-head" }, [
            el("h2", { text: "02-Typography 字体与排版变量" }),
            el("span", { class: "ds-section-stat", text: `${list.length} 项` })
          ]),
          el("div", { class: "ds-table-wrap" }, [
            el("table", { class: "ds-table" }, [
              el("thead", {}, el("tr", {}, [el("th", { text: "CSS 变量（点击复制）" }), el("th", { text: "Figma 路径" }), el("th", { text: "数值" }), el("th", { text: "预览" })])),
              el("tbody", {}, rows)
            ])
          ])
        ])
      );
    }

    function renderLayoutSection(list) {
      if (!list.length) return;
      const subCats = ["all", "space", "width", "height", "min-width", "max-width", "line-height", "break-point"];
      const filteredSub = state.layoutSub === "all" ? list : list.filter((v) => v.subGroup === state.layoutSub);

      const subTabs = el(
        "div",
        { class: "ds-subtabs", role: "tablist", "aria-label": "布局分类筛选" },
        subCats.map((sc) => {
          const cnt = sc === "all" ? list.length : list.filter((v) => v.subGroup === sc).length;
          return el("button", {
            type: "button",
            role: "tab",
            class: "ds-subtab-btn",
            "aria-selected": state.layoutSub === sc ? "true" : "false",
            text: `${sc === "all" ? "全部" : sc} (${cnt})`,
            onClick: () => {
              state.layoutSub = sc;
              updateResults();
            }
          });
        })
      );

      const rows = filteredSub.map((v) => {
        const val = v.values.default;
        const bar = el("div", { class: "ds-space-bar" });
        const num = parseFloat(val);
        bar.style.width = !num ? "2px" : `min(${Math.round(num)}px, 180px)`;
        return el("tr", {}, [
          el("td", {}, [
            el("button", { type: "button", class: "ds-table-row-btn", onClick: () => copyVarRef(v) }, [
              el("span", { text: v.boundCssVar || v.cssVar }),
              v.boundInDemo ? el("span", { class: "ds-bound-dot", title: "已绑定 Demo" }) : null
            ])
          ]),
          el("td", { class: "ds-mono", text: v.name }),
          el("td", { class: "ds-mono", text: val }),
          el("td", {}, bar)
        ]);
      });

      resultsWrap.appendChild(
        el("section", { class: "ds-section" }, [
          el("div", { class: "ds-section-head" }, [
            el("h2", { text: "03-Layout 间距、尺寸与断点变量" }),
            el("span", { class: "ds-section-stat", text: `${filteredSub.length} 项` })
          ]),
          subTabs,
          el("div", { class: "ds-table-wrap" }, [
            el("table", { class: "ds-table" }, [
              el("thead", {}, el("tr", {}, [el("th", { text: "CSS 变量（点击复制）" }), el("th", { text: "Figma 路径" }), el("th", { text: "数值" }), el("th", { text: "标尺" })])),
              el("tbody", {}, rows)
            ])
          ])
        ])
      );
    }

    function renderStyleSection(list) {
      if (!list.length) return;
      const rows = list.map((v) => {
        const val = v.values.default;
        let visual = el("span", { class: "ds-mono", text: val });
        if (v.subGroup === "radius") {
          const box = el("div", { class: "ds-radius-box" });
          box.style.borderRadius = val;
          visual = box;
        } else if (v.resolvedType === "COLOR") {
          const box = el("div", { class: "ds-radius-box" });
          box.style.background = val;
          visual = box;
        } else if (v.subGroup === "stroke") {
          const bar = el("div", { class: "ds-space-bar" });
          bar.style.width = "88px";
          bar.style.height = Math.max(1, parseFloat(val)) + "px";
          visual = bar;
        }
        return el("tr", {}, [
          el("td", {}, [
            el("button", { type: "button", class: "ds-table-row-btn", onClick: () => copyVarRef(v) }, [
              el("span", { text: v.boundCssVar || v.cssVar }),
              v.boundInDemo ? el("span", { class: "ds-bound-dot", title: "已绑定 Demo" }) : null
            ])
          ]),
          el("td", { class: "ds-mono", text: v.name }),
          el("td", { class: "ds-mono", text: val }),
          el("td", {}, visual)
        ]);
      });

      resultsWrap.appendChild(
        el("section", { class: "ds-section" }, [
          el("div", { class: "ds-section-head" }, [
            el("h2", { text: "04-Style 圆角、透明度、描边与模糊变量" }),
            el("span", { class: "ds-section-stat", text: `${list.length} 项` })
          ]),
          el("div", { class: "ds-table-wrap" }, [
            el("table", { class: "ds-table" }, [
              el("thead", {}, el("tr", {}, [el("th", { text: "CSS 变量（点击复制）" }), el("th", { text: "Figma 路径" }), el("th", { text: "数值" }), el("th", { text: "样式" })])),
              el("tbody", {}, rows)
            ])
          ])
        ])
      );
    }

    function renderShadowsSection(q) {
      const list = shadows.filter((s) => !q || s.name.toLowerCase().includes(q) || s.cssVar.toLowerCase().includes(q) || s.cssShadow.toLowerCase().includes(q));
      if (!list.length) return;
      resultsWrap.appendChild(
        el("section", { class: "ds-section" }, [
          el("div", { class: "ds-section-head" }, [
            el("h2", { text: "Effect Styles · 本地阴影层级" }),
            el("span", { class: "ds-section-stat", text: `${list.length} 项` })
          ]),
          el(
            "div",
            { class: "ds-shadow-grid" },
            list.map((s) => {
              const preview = el("div", { class: "ds-shadow-preview", text: s.name.replace(/^Shadow\//, "") });
              preview.style.boxShadow = s.cssShadow;
              return el(
                "button",
                {
                  type: "button",
                  class: "ds-shadow-item",
                  onClick: () => copyText(`var(${s.cssVar})`, s.cssVar)
                },
                [
                  preview,
                  el("div", { class: "ds-mono", text: s.cssVar }),
                  el("div", { class: "ds-muted-meta", text: s.cssShadow })
                ]
              );
            })
          )
        ])
      );
    }

    function renderDemoDirectSection(q) {
      const list = demoDirectEntries.filter(([k, v]) => !q || k.toLowerCase().includes(q) || String(v.$value).toLowerCase().includes(q));
      if (!list.length) return;
      const rows = list.map(([k, v]) => {
        const swatch = el("span", { class: "ds-radius-box" });
        if (v.$type === "color") swatch.style.background = v.$value;
        else swatch.textContent = v.$value;
        return el("tr", {}, [
          el("td", {}, el("button", { type: "button", class: "ds-table-row-btn", text: `--${k}`, onClick: () => copyText(`var(--${k})`, `--${k}`) })),
          el("td", { class: "ds-mono", text: String(v.$value) }),
          el("td", { text: v.$description || "Demo 扩展 Token" }),
          el("td", {}, swatch)
        ]);
      });

      resultsWrap.appendChild(
        el("section", { class: "ds-section" }, [
          el("div", { class: "ds-section-head" }, [
            el("h2", { text: "Demo 直接扩展 Token（Figma 变量库外补充）" }),
            el("span", { class: "ds-section-stat", text: `${list.length} 项` })
          ]),
          el("div", { class: "ds-table-wrap" }, [
            el("table", { class: "ds-table" }, [
              el("thead", {}, el("tr", {}, [el("th", { text: "CSS 变量（点击复制）" }), el("th", { text: "数值" }), el("th", { text: "用途说明" }), el("th", { text: "预览" })])),
              el("tbody", {}, rows)
            ])
          ])
        ])
      );
    }

    const modeSwitch = el(
      "div",
      { class: "ds-segmented", role: "group", "aria-label": "颜色模式预览" },
      ["Light", "Dark"].map((m) =>
        el("button", {
          type: "button",
          text: m === "Light" ? "Light 浅色" : "Dark 深色",
          "aria-pressed": state.colorMode === m ? "true" : "false",
          onClick: () => {
            state.colorMode = m;
            modeSwitch.querySelectorAll("button").forEach((b, idx) => b.setAttribute("aria-pressed", (idx === 0 ? "Light" : "Dark") === m ? "true" : "false"));
            updateResults();
          }
        })
      )
    );

    const boundCheckbox = el("input", {
      type: "checkbox",
      checked: state.boundOnly,
      onChange: (e) => {
        state.boundOnly = e.target.checked;
        updateResults();
      }
    });

    const searchInput = el("input", {
      type: "search",
      class: "ds-search-input",
      "aria-label": "跨全库搜索变量",
      placeholder: "跨全库搜索 Figma 路径 / --var / 色值",
      value: state.tokenSearch,
      onInput: (e) => {
        state.tokenSearch = e.target.value;
        updateResults();
      }
    });

    const boundLabel = el("label", { class: "ds-check-control" }, [boundCheckbox, el("span", { text: `仅看 Demo 已绑定 (${figma.demoBoundCount ?? 0})` })]);

    function updateResults() {
      clearEl(resultsWrap);
      const q = state.tokenSearch.trim().toLowerCase();
      const showAllCollections = Boolean(q);
      modeSwitch.hidden = !showAllCollections && state.foundSection !== "01-Color" && state.foundSection !== "semantic";
      boundLabel.hidden = !showAllCollections && ["semantic", "shadows", "demoDirect"].includes(state.foundSection);

      const baseFiltered = figmaVars.filter((v) => {
        if (state.boundOnly && !v.boundInDemo) return false;
        return matchesSearch(v, q);
      });

      if (showAllCollections) {
        if (!state.boundOnly) renderSemanticSection(q, true);
        renderColorSection(baseFiltered.filter((v) => v.collectionName === "01-Color"), true);
        renderTypographySection(baseFiltered.filter((v) => v.collectionName === "02-Typography"));
        renderLayoutSection(baseFiltered.filter((v) => v.collectionName === "03-Layout"));
        renderStyleSection(baseFiltered.filter((v) => v.collectionName === "04-Style"));
        if (!state.boundOnly) {
          renderShadowsSection(q);
          renderDemoDirectSection(q);
        }
      } else if (state.foundSection === "semantic") {
        renderSemanticSection(q, false);
      } else if (state.foundSection === "01-Color") {
        renderColorSection(baseFiltered.filter((v) => v.collectionName === "01-Color"), false);
      } else if (state.foundSection === "02-Typography") {
        renderTypographySection(baseFiltered.filter((v) => v.collectionName === "02-Typography"));
      } else if (state.foundSection === "03-Layout") {
        renderLayoutSection(baseFiltered.filter((v) => v.collectionName === "03-Layout"));
      } else if (state.foundSection === "04-Style") {
        renderStyleSection(baseFiltered.filter((v) => v.collectionName === "04-Style"));
      } else if (state.foundSection === "shadows") {
        renderShadowsSection(q);
      } else if (state.foundSection === "demoDirect") {
        renderDemoDirectSection(q);
      }

      if (!resultsWrap.firstChild) {
        resultsWrap.appendChild(el("p", { class: "ds-muted-meta", text: "当前筛选条件下没有匹配的变量，请清空关键词或取消仅看已绑定筛选。" }));
      }
    }

    const canvasCol = el("div", { class: "ds-canvas-col" }, [
      el("header", { class: "ds-doc-header" }, [
        el("h1", { text: "语义变量层与 Figma 原语底座" }),
        el("p", {
          class: "ds-doc-lead",
          text: `面向多人 Vibe Coding：默认置顶 ${semanticTokens.length} 个业务语义变量（全部别名绑定至 Figma ${figmaVars.length} 个原语与 ${shadows.length} 套阴影），自动继承 Light/Dark 双模式并自动生成 Figma 05-Semantic 回写清单。`
        }),
        el("div", {
          class: "ds-doc-meta",
          text: `${semanticTokens.length} 个语义变量 (首选) · ${figmaVars.length} 个 Figma 原语 · ${figma.demoBoundCount ?? 0} 个兼容短名 · ${figma.driftItems?.length ?? 0} 项漂移`
        })
      ]),
      el("div", { class: "ds-controls-bar" }, [
        searchInput,
        el("div", { class: "ds-controls-right" }, [
          modeSwitch,
          boundLabel
        ])
      ]),
      resultsWrap
    ]);

    updateResults();
    return el("div", { class: "ds-workbench" }, [rail, canvasCol]);
  }

  /* ------------------------------------------------------------------------
     Real Component Instance Factories (Consuming components/core.css)
     ------------------------------------------------------------------------ */
  function buildLiveActionButtonsRows() {
    return [
      {
        label: "主品牌操作 (.design-create-btn)",
        nodes: [el("button", { type: "button", class: "design-create-btn", text: "新建设计", onClick: () => showToast("点击了 .design-create-btn") })]
      },
      {
        label: "详情操作与三态 (.ext-detail-cta / share)",
        nodes: (() => {
          const btn = el("button", { type: "button", class: "ext-detail-cta", "data-state": "install", text: "安装" });
          btn.addEventListener("click", () => {
            const installed = btn.getAttribute("data-state") === "installed";
            btn.setAttribute("data-state", installed ? "install" : "installed");
            btn.textContent = installed ? "安装" : "已安装";
          });
          return [
            btn,
            el("button", { type: "button", class: "ext-detail-cta", "data-state": "installed", text: "已安装" }),
            el("button", { type: "button", class: "ext-detail-share" }, [createExtShareSvg(), "分享"])
          ];
        })()
      },
      {
        label: "卡片行内动作 (.ext-action-btn)",
        nodes: [
          el("button", { type: "button", class: "ext-action-btn", "aria-label": "安装插件" }, el("img", { src: "assets/plus.svg", alt: "" })),
          el("button", { type: "button", class: "ext-action-btn", "data-state": "update", text: "更新" }),
          el("button", { type: "button", class: "ext-action-btn", "data-state": "installed", text: "已安装" })
        ]
      },
      {
        label: "抽屉底部动作 (.asset-drawer-*)",
        nodes: [
          el("button", { type: "button", class: "asset-drawer-secondary", text: "复制 Figma 链接" }),
          el("button", { type: "button", class: "asset-drawer-primary", text: "应用到工作台" })
        ]
      },
      {
        label: "输入工具与发送 (.square-button / .send-button)",
        nodes: [
          el("button", { type: "button", class: "square-button", "aria-label": "添加附件" }, el("img", { src: "assets/plus.svg", alt: "" })),
          el("button", { type: "button", class: "square-button send-button", "aria-label": "发送消息" }, el("img", { src: "assets/send.svg", alt: "" })),
          el("button", { type: "button", class: "square-button send-button", "aria-label": "禁用发送", disabled: true }, el("img", { src: "assets/send.svg", alt: "" }))
        ]
      }
    ];
  }

  function buildLivePillTabs(className = "ext-categories", activeIdx = 0, onPick) {
    const labels = className === "design-nav"
      ? ["我的设计", "团队推荐", "官网风格", "控制台模版"]
      : ["全部推荐", "代码开发", "视觉设计", "效率工具", "工作套件"];
    const wrap = el("div", { class: className, role: "group", "aria-label": "胶囊分类示例" });
    labels.forEach((txt, idx) => {
      const btn = el("button", {
        type: "button",
        text: txt,
        "aria-pressed": idx === activeIdx ? "true" : "false",
        onClick: () => {
          wrap.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === idx ? "true" : "false"));
          if (onPick) onPick(idx, txt);
        }
      });
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function buildLivePermissionCard(title, showChevron, onDecision) {
    const allowChildren = ["允许一次"];
    if (showChevron) allowChildren.push(el("span", { class: "permission-chevron" }, el("img", { src: "assets/permission-chevron.svg", alt: "" })));
    return el("section", { class: "permission-card", style: "width:min(100%, 480px); background:var(--neutral-0);", "aria-label": "权限审批卡片示例" }, [
      el("h2", { text: title }),
      el("div", { class: "permission-actions" }, [
        el("button", {
          type: "button",
          text: "拒绝",
          onClick: () => {
            showToast("审批动作：已拒绝");
            if (onDecision) onDecision("已拒绝");
          }
        }),
        el(
          "button",
          {
            type: "button",
            class: "permission-allow-btn",
            onClick: () => {
              showToast("审批动作：允许一次");
              if (onDecision) onDecision("已允许一次");
            }
          },
          allowChildren
        )
      ])
    ]);
  }

  function buildLiveTaskCard(title, meta, tagsList) {
    const card = el("div", { class: "task-card", style: "max-width:460px;", role: "button", tabindex: "0" }, [
      el("div", { class: "task-card-head" }, [
        el("img", { src: "assets/task-running.svg", alt: "" }),
        el("span", { class: "task-name", title, text: title }),
        el("img", { src: "assets/more.svg", alt: "" })
      ]),
      el("div", { class: "task-meta", text: meta }),
      el(
        "div",
        { class: "task-tags" },
        tagsList.map((tag) =>
          el("span", {
            class: "task-tag",
            text: tag,
            onClick: (e) => {
              e.stopPropagation();
              showToast(`跳转关联产物：${tag}`);
            }
          })
        )
      )
    ]);
    card.addEventListener("click", () => showToast(`打开任务详情：${title}`));
    return card;
  }

  function buildLiveFileCardsGrid(viewMode = "grid") {
    const items = [
      { name: "SDLC-视觉规范.md", meta: "设计文档 · 1 小时前" },
      { name: "tokens.json", meta: "W3C Tokens · 刚刚" },
      { name: "core.css", meta: "共享样式 · 刚刚" },
      { name: "组件交互走查.pdf", meta: "QA 报告 · 2 小时前" }
    ];
    return el("div", { class: "context-groups", "data-view": viewMode }, [
      el(
        "div",
        { class: "context-grid" },
        items.map((it) =>
          el(
            "button",
            {
              type: "button",
              class: "file-card",
              style: "background:var(--neutral-0);",
              onClick: () => showToast(`预览产物：${it.name}`)
            },
            [
              el("div", { class: "file-frame" }),
              el("div", { class: "file-information" }, [
                el("div", { class: "file-name", text: it.name }),
                el("div", { class: "file-meta", text: it.meta })
              ])
            ]
          )
        )
      )
    ]);
  }

  function buildLiveExtensionCard(item, actionState, badgeType, interactive = true) {
    const iconWrap = el("span", { class: "ext-card-icon" });
    const iconKey = item?.icon || item?.iconId || "lark";
    if (typeof createExtIconSvg === "function") {
      iconWrap.appendChild(createExtIconSvg(iconKey));
    } else {
      iconWrap.textContent = "EXT";
    }

    const titleRow = el("span", { class: "ext-card-title-row" }, [
      el("span", { class: "ext-card-name", text: item?.name || "飞书" })
    ]);
    if (badgeType !== "none" && typeof createExtBadgeSvg === "function") {
      const badgeWrap = el("span", { class: "ext-card-badge" });
      badgeWrap.appendChild(createExtBadgeSvg(badgeType));
      titleRow.appendChild(badgeWrap);
    }

    const actionBtn = el("button", {
      type: "button",
      class: "ext-action-btn",
      "aria-label": `${actionState === "installed" ? "已安装" : actionState === "update" ? "更新" : "安装"} ${item?.name || ""}`
    });
    if (actionState === "installed") {
      actionBtn.setAttribute("data-state", "installed");
      actionBtn.textContent = "已安装";
    } else if (actionState === "update") {
      actionBtn.setAttribute("data-state", "update");
      actionBtn.textContent = "更新";
    } else {
      actionBtn.textContent = "+";
    }

    if (interactive) {
      actionBtn.addEventListener("click", () => {
        const cur = actionBtn.getAttribute("data-state");
        if (!cur) {
          actionBtn.setAttribute("data-state", "installed");
          actionBtn.textContent = "已安装";
          showToast(`已安装 ${item?.name || "插件"}`);
        } else if (cur === "update") {
          actionBtn.setAttribute("data-state", "installed");
          actionBtn.textContent = "已安装";
          showToast(`已更新 ${item?.name || "插件"}`);
        } else {
          actionBtn.removeAttribute("data-state");
          actionBtn.textContent = "+";
          showToast(`已卸载 ${item?.name || "插件"}`);
        }
      });
    }

    return el("div", { class: "ext-card", style: "background:var(--neutral-0); border:var(--stroke-1) solid var(--neutral-2); width:min(100%, 340px);" }, [
      el(
        "button",
        {
          type: "button",
          class: "ext-card-main",
          onClick: () => showToast(`打开扩展详情：${item?.name || "飞书"}`)
        },
        [
          iconWrap,
          el("span", { class: "ext-card-info" }, [
            titleRow,
            el("span", { class: "ext-card-desc", text: item?.desc || "在工作台对话中无缝连接日常研发与办公工具" })
          ])
        ]
      ),
      actionBtn
    ]);
  }

  /* ------------------------------------------------------------------------
     Tab 2: Components (Overview / Playground / Specs & Figma)
     ------------------------------------------------------------------------ */
  function renderComponentOverview(comp) {
    const stageRows = [];

    if (comp.id === "action-button") {
      for (const r of buildLiveActionButtonsRows()) {
        stageRows.push(el("div", { class: "ds-specimen-row" }, [el("div", { class: "ds-specimen-title", text: r.label }), el("div", { class: "ds-specimen-slot" }, r.nodes)]));
      }
    } else if (comp.id === "pill-tabs") {
      stageRows.push(
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: ".ext-categories（扩展市场）" }),
          el("div", { class: "ds-specimen-slot" }, buildLivePillTabs("ext-categories", 0))
        ]),
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: ".design-nav（创意设计）" }),
          el("div", { class: "ds-specimen-slot" }, buildLivePillTabs("design-nav", 1))
        ])
      );
    } else if (comp.id === "permission-card") {
      stageRows.push(
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "标准授权确认卡（含作用域）" }),
          el("div", { class: "ds-specimen-slot" }, buildLivePermissionCard("允许工作台执行本地命令：node scripts/audit-ds.mjs？", true))
        ]),
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "双键精简确认卡" }),
          el("div", { class: "ds-specimen-slot" }, buildLivePermissionCard("允许写入：components/core.css？", false))
        ])
      );
    } else if (comp.id === "task-card") {
      stageRows.push(
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "进行中任务（含关联标签）" }),
          el("div", { class: "ds-specimen-slot" }, buildLiveTaskCard("设计系统最小闭环实现与校验", "5 分钟前 · 4 项产物", ["core.css", "tokens.json", "AGENTS.md"]))
        ]),
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "超长标题自动截断" }),
          el("div", { class: "ds-specimen-slot" }, buildLiveTaskCard("全量同步 Figma 工作台组件库节点并与代码资产进行双向一致校验", "2 小时前 · 已完成", ["figma-sync", "audit-pass"]))
        ])
      );
    } else if (comp.id === "file-card") {
      const cqBox = el("div", { class: "ds-cq-frame" });
      cqBox.style.width = "640px";
      cqBox.appendChild(
        el("div", { class: "ds-cq-readout" }, [
          el("span", { text: "@container context-panel = 640px（3 列）" }),
          el("span", { text: "可在 Playground 拖动宽度测试 2/3/4/5 列" })
        ])
      );
      cqBox.appendChild(buildLiveFileCardsGrid("grid"));

      stageRows.push(
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "网格模式（默认 640px）" }),
          el("div", { class: "ds-specimen-slot" }, cqBox)
        ]),
        el("div", { class: "ds-specimen-row" }, [
          el("div", { class: "ds-specimen-title", text: "列表模式（data-view=\"list\"）" }),
          el("div", { class: "ds-specimen-slot" }, el("div", { style: "width:100%;" }, buildLiveFileCardsGrid("list")))
        ])
      );
    } else if (comp.id === "extension-card") {
      const catalog = getExtCatalog();
      const sampleItems = [
        catalog.find((i) => i.name.includes("飞书")) || catalog[0] || { name: "飞书", icon: "lark", desc: "团队消息、文档与审批协作插件" },
        catalog.find((i) => i.name.includes("Figma")) || catalog[1] || { name: "Figma", icon: "figma", desc: "设计稿实时预览与规范映射" },
        catalog.find((i) => i.name.includes("Context7")) || catalog[2] || { name: "Context7", icon: "context7", desc: "检索最新开发文档与 API 规范" }
      ];
      const states = [
        { state: "install", label: "可安装态（+）", badge: "official" },
        { state: "update", label: "可更新态（更新）", badge: "official" },
        { state: "installed", label: "已安装态（已安装）", badge: "community" }
      ];
      states.forEach((st, idx) => {
        stageRows.push(
          el("div", { class: "ds-specimen-row" }, [
            el("div", { class: "ds-specimen-title", text: st.label }),
            el("div", { class: "ds-specimen-slot" }, buildLiveExtensionCard(sampleItems[idx], st.state, st.badge, true))
          ])
        );
      });
    }

    const anatomyRows = (comp.anatomy || []).map((a) =>
      el("tr", {}, [el("td", { text: a.part }), el("td", { class: "ds-mono", text: a.selector }), el("td", { text: a.role })])
    );

    return el("div", { class: "ds-section", style: "gap:32px;" }, [
      el("div", { class: "ds-stage" }, stageRows),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h3", { text: "结构拆解与工作台复用位置" }),
          el("span", { class: "ds-section-stat", text: (comp.usedIn || []).join(" · ") })
        ]),
        el("div", { class: "ds-table-wrap" }, [
          el("table", { class: "ds-table" }, [
            el("thead", {}, el("tr", {}, [el("th", { text: "部分" }), el("th", { text: "CSS 选择器" }), el("th", { text: "职责说明" })])),
            el("tbody", {}, anatomyRows)
          ])
        ])
      ])
    ]);
  }

  function renderComponentPlayground(comp) {
    const pgState = state.playground[comp.id];
    const stage = el("div", { class: "ds-play-stage" });
    const controls = el("div", { class: "ds-play-controls" });
    const codePre = el("pre", { class: "ds-code-pre", text: comp.codeSnippet });
    let generatedHtml = comp.codeSnippet;

    function updateStage() {
      clearEl(stage);
      if (comp.id === "action-button") {
        const btn = el("button", {
          type: "button",
          class: pgState.variant,
          disabled: pgState.disabled,
          text: pgState.label
        });
        if (["ext-detail-cta", "ext-action-btn"].includes(pgState.variant) && pgState.dataState !== "install") {
          btn.setAttribute("data-state", pgState.dataState);
        }
        stage.appendChild(el("div", { style: "display:flex; justify-content:center;" }, btn));
        generatedHtml = `<button type="button" class="${pgState.variant}"${
          pgState.dataState !== "install" ? ` data-state="${pgState.dataState}"` : ""
        }${pgState.disabled ? " disabled" : ""}>${pgState.label}</button>`;
      } else if (comp.id === "pill-tabs") {
        stage.appendChild(
          buildLivePillTabs(pgState.className, pgState.activeIndex, (idx) => {
            pgState.activeIndex = idx;
            updateStage();
          })
        );
        generatedHtml = `<div class="${pgState.className}" role="group">\n  <button type="button" aria-pressed="${pgState.activeIndex === 0}">全部推荐</button>\n  <button type="button" aria-pressed="${pgState.activeIndex === 1}">代码开发</button>\n</div>`;
      } else if (comp.id === "permission-card") {
        stage.appendChild(
          el("div", { style: "display:flex; justify-content:center;" }, buildLivePermissionCard(pgState.title, pgState.showChevron, (dec) => {
            pgState.decision = dec;
            const chip = controls.querySelector("[data-decision-chip]");
            if (chip) chip.textContent = `最近操作反馈：${dec}`;
          }))
        );
        generatedHtml = `<section class="permission-card">\n  <h2>${pgState.title}</h2>\n  <div class="permission-actions">\n    <button type="button">拒绝</button>\n    <button type="button" class="permission-allow-btn">允许一次${
          pgState.showChevron ? ` <span class="permission-chevron"><img src="assets/permission-chevron.svg" alt=""></span>` : ""
        }</button>\n  </div>\n</section>`;
      } else if (comp.id === "task-card") {
        const tags = pgState.tags.split(",").map((s) => s.trim()).filter(Boolean);
        stage.appendChild(el("div", { style: "display:flex; justify-content:center;" }, buildLiveTaskCard(pgState.title, pgState.meta, tags)));
        generatedHtml = comp.codeSnippet;
      } else if (comp.id === "file-card") {
        const w = pgState.containerWidth;
        const colDesc = pgState.viewMode === "list" ? "列表 1 列" : w <= 520 ? "2 列" : w < 720 ? "3 列" : w < 1240 ? "4 列" : "5 列";
        const cqBox = el("div", { class: "ds-cq-frame" });
        cqBox.style.width = `${w}px`;
        cqBox.appendChild(
          el("div", { class: "ds-cq-readout" }, [
            el("span", { text: `@container context-panel: ${w}px` }),
            el("span", { text: `触发规则 -> ${colDesc}` })
          ])
        );
        cqBox.appendChild(buildLiveFileCardsGrid(pgState.viewMode));
        stage.appendChild(cqBox);
        generatedHtml = `<div class="context-groups" data-view="${pgState.viewMode}">\n  <div class="context-grid">\n    <button type="button" class="file-card">...</button>\n  </div>\n</div>`;
      } else if (comp.id === "extension-card") {
        const catalog = getExtCatalog().slice(0, 8);
        const item = catalog[pgState.itemIndex] || catalog[0] || { name: "飞书", icon: "lark", desc: "团队消息、文档与审批协作插件" };
        stage.appendChild(el("div", { style: "display:flex; justify-content:center;" }, buildLiveExtensionCard(item, pgState.actionState, pgState.badgeType, false)));
        generatedHtml = comp.codeSnippet;
      }
      codePre.textContent = generatedHtml;
    }

    if (comp.id === "action-button") {
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "Variant Class" }),
          el("select", { onChange: (e) => { pgState.variant = e.target.value; updateStage(); } },
            ["ext-detail-cta", "design-create-btn", "asset-drawer-primary", "asset-drawer-secondary", "ext-detail-share", "ext-action-btn", "square-button send-button"].map((v) =>
              el("option", { value: v, text: `.${v}`, selected: pgState.variant === v })
            )
          )
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "data-state" }),
          el("select", { onChange: (e) => { pgState.dataState = e.target.value; updateStage(); } },
            ["install", "update", "installed"].map((s) => el("option", { value: s, text: s, selected: pgState.dataState === s }))
          )
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "Label Text" }),
          el("input", { type: "text", value: pgState.label, onInput: (e) => { pgState.label = e.target.value; updateStage(); } })
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", {}, [
            el("span", { text: "Disabled" }),
            el("input", { type: "checkbox", checked: pgState.disabled, onChange: (e) => { pgState.disabled = e.target.checked; updateStage(); } })
          ])
        ])
      );
    } else if (comp.id === "pill-tabs") {
      const idxLabel = el("label", { text: `当前激活 Tab 索引: ${pgState.activeIndex}` });
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "Container Class" }),
          el("select", { onChange: (e) => { pgState.className = e.target.value; updateStage(); } },
            ["ext-categories", "design-nav"].map((c) => el("option", { value: c, text: `.${c}`, selected: pgState.className === c }))
          )
        ]),
        el("div", { class: "ds-control-row" }, [
          idxLabel,
          el("input", {
            type: "range",
            min: "0",
            max: "3",
            value: String(pgState.activeIndex),
            onInput: (e) => {
              pgState.activeIndex = Number(e.target.value);
              idxLabel.textContent = `当前激活 Tab 索引: ${pgState.activeIndex}`;
              updateStage();
            }
          })
        ])
      );
    } else if (comp.id === "permission-card") {
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "审批说明标题" }),
          el("input", { type: "text", value: pgState.title, onInput: (e) => { pgState.title = e.target.value; updateStage(); } })
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", {}, [
            el("span", { text: "显示作用域下拉 (.permission-chevron)" }),
            el("input", { type: "checkbox", checked: pgState.showChevron, onChange: (e) => { pgState.showChevron = e.target.checked; updateStage(); } })
          ])
        ]),
        el("div", { class: "ds-muted-meta", "data-decision-chip": "true", text: `最近操作反馈：${pgState.decision}` })
      );
    } else if (comp.id === "task-card") {
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "任务名称" }),
          el("input", { type: "text", value: pgState.title, onInput: (e) => { pgState.title = e.target.value; updateStage(); } })
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "元信息 (.task-meta)" }),
          el("input", { type: "text", value: pgState.meta, onInput: (e) => { pgState.meta = e.target.value; updateStage(); } })
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "标签（逗号分隔）" }),
          el("input", { type: "text", value: pgState.tags, onInput: (e) => { pgState.tags = e.target.value; updateStage(); } })
        ])
      );
    } else if (comp.id === "file-card") {
      const widthVal = el("span", { class: "ds-mono", text: `${pgState.containerWidth}px` });
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", {}, [el("span", { text: "容器宽度 (触发 @container)" }), widthVal]),
          el("input", {
            type: "range",
            min: "340",
            max: "1280",
            step: "10",
            value: String(pgState.containerWidth),
            onInput: (e) => {
              pgState.containerWidth = Number(e.target.value);
              widthVal.textContent = `${pgState.containerWidth}px`;
              updateStage();
            }
          })
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "视图模式 (data-view)" }),
          el("select", { onChange: (e) => { pgState.viewMode = e.target.value; updateStage(); } },
            ["grid", "list"].map((m) => el("option", { value: m, text: m, selected: pgState.viewMode === m }))
          )
        ])
      );
    } else if (comp.id === "extension-card") {
      const catalog = getExtCatalog().slice(0, 8);
      controls.append(
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "真实扩展数据源" }),
          el("select", { onChange: (e) => { pgState.itemIndex = Number(e.target.value); updateStage(); } },
            catalog.map((c, idx) => el("option", { value: String(idx), text: c.name, selected: pgState.itemIndex === idx }))
          )
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "按钮状态 (data-state)" }),
          el("select", { onChange: (e) => { pgState.actionState = e.target.value; updateStage(); } },
            ["install", "update", "installed"].map((s) => el("option", { value: s, text: s, selected: pgState.actionState === s }))
          )
        ]),
        el("div", { class: "ds-control-row" }, [
          el("label", { text: "认证徽章" }),
          el("select", { onChange: (e) => { pgState.badgeType = e.target.value; updateStage(); } },
            ["official", "community", "none"].map((b) => el("option", { value: b, text: b, selected: pgState.badgeType === b }))
          )
        ])
      );
    }

    updateStage();

    const codePanel = el("div", { class: "ds-code-panel" }, [
      el("div", { class: "ds-code-head" }, [
        el("span", { class: "ds-mono", text: "HTML 片段（直接复用 components/core.css）" }),
        el("button", {
          type: "button",
          class: "ds-secondary-btn",
          text: "复制代码",
          onClick: () => copyText(generatedHtml, `${comp.name} HTML`)
        })
      ]),
      codePre
    ]);

    return el("div", { class: "ds-section", style: "gap:24px;" }, [
      el("div", { class: "ds-playground", "data-wide": comp.id === "file-card" ? "true" : undefined }, [stage, controls]),
      codePanel
    ]);
  }

  function renderComponentSpecs(comp) {
    const flatTokenMap = new Map((dsData.tokens?.flat || []).map((t) => [t.name, t]));

    const tokenRows = (comp.tokens || []).map((t) => {
      const info = flatTokenMap.get(t);
      const valText = info
        ? info.darkValue && info.darkValue !== info.value
          ? `${info.value} / Dark ${info.darkValue}`
          : info.value
        : "—";
      return el("tr", {}, [
        el("td", {}, el("button", { type: "button", class: "ds-table-row-btn", text: t, onClick: () => copyText(`var(${t})`, t) })),
        el("td", { class: "ds-mono", text: info?.figmaName || "Demo 扩展变量" }),
        el("td", { class: "ds-mono", text: valText }),
        el("td", { class: "ds-muted-meta", text: info?.figmaId || "—" })
      ]);
    });

    const propsTable = el("div", { class: "ds-table-wrap" }, [
      el("table", { class: "ds-table" }, [
        el("thead", {}, el("tr", {}, [el("th", { text: "属性" }), el("th", { text: "类型" }), el("th", { text: "默认值" }), el("th", { text: "可选值" }), el("th", { text: "说明" })])),
        el(
          "tbody",
          {},
          (comp.props || []).map((p) =>
            el("tr", {}, [
              el("td", { class: "ds-mono", text: p.name }),
              el("td", { class: "ds-mono", text: p.type }),
              el("td", { class: "ds-mono", text: String(p.default) }),
              el("td", { class: "ds-mono", text: (p.options || []).join(" | ") || "—" }),
              el("td", { text: p.description })
            ])
          )
        )
      ])
    ]);

    const statesTable = el("div", { class: "ds-table-wrap" }, [
      el("table", { class: "ds-table" }, [
        el("thead", {}, el("tr", {}, [el("th", { text: "状态" }), el("th", { text: "选择器 / 属性" }), el("th", { text: "视觉规则" })])),
        el(
          "tbody",
          {},
          (comp.states || []).map((s) =>
            el("tr", {}, [el("td", { text: s.name }), el("td", { class: "ds-mono", text: s.selectorOrAttr }), el("td", { text: s.visualRule })])
          )
        )
      ])
    ]);

    const a11y = comp.accessibility || { wcag: "WCAG 2.2 AA", keyboard: [], aria: [], contrast: "" };
    const figma = comp.figma || {};

    return el("div", { class: "ds-section", style: "gap:32px;" }, [
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h3", { text: "依赖 Tokens 与 Figma 变量映射" }),
          el("span", { class: "ds-section-stat", text: `${(comp.tokens || []).length} 个关联变量，点击复制` })
        ]),
        el("div", { class: "ds-table-wrap" }, [
          el("table", { class: "ds-table" }, [
            el("thead", {}, el("tr", {}, [el("th", { text: "CSS 变量" }), el("th", { text: "Figma 变量路径" }), el("th", { text: "数值" }), el("th", { text: "Variable ID" })])),
            el("tbody", {}, tokenRows)
          ])
        ])
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [el("h3", { text: "Props / Variants" })]),
        propsTable
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [el("h3", { text: "交互状态矩阵" })]),
        statesTable
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h3", { text: `可访问性规范 (${a11y.wcag})` }),
          figma.url
            ? el("a", {
                class: "ds-text-link",
                href: figma.url,
                target: "_blank",
                rel: "noopener noreferrer",
                text: `Figma 实例 ${figma.nodeId} ↗`
              })
            : null
        ]),
        el("ul", { class: "ds-plain-list" }, [
          el("li", { text: `键盘交互：${(a11y.keyboard || []).join("；")}` }),
          el("li", { text: `ARIA 语义：${(a11y.aria || []).join("；")}` }),
          el("li", { text: `对比度要求：${a11y.contrast}` })
        ])
      ]),
      el("div", { class: "ds-guidelines-grid" }, [
        el("div", { class: "ds-guide-col", "data-kind": "do" }, [
          el("h4", { text: "推荐做法 (Do)" }),
          el("ul", {}, (comp.guidelines?.do || []).map((d) => el("li", { text: d })))
        ]),
        el("div", { class: "ds-guide-col", "data-kind": "dont" }, [
          el("h4", { text: "避免做法 (Don't)" }),
          el("ul", {}, (comp.guidelines?.dont || []).map((d) => el("li", { text: d })))
        ])
      ])
    ]);
  }

  function renderComponents() {
    const components = dsData.registry.components || [];
    const current = components.find((c) => c.id === state.compId) || components[0];
    if (!current) return el("div", { class: "ds-single-col", text: "组件注册表为空。" });

    const groups = new Map();
    for (const c of components) {
      if (!groups.has(c.category)) groups.set(c.category, []);
      groups.get(c.category).push(c);
    }

    const rail = el("aside", { class: "ds-rail", "aria-label": "组件库目录" });
    for (const [cat, items] of groups.entries()) {
      const grp = el("div", { class: "ds-rail-group" }, [el("div", { class: "ds-rail-label", text: cat })]);
      for (const c of items) {
        grp.appendChild(
          el(
            "button",
            {
              type: "button",
              class: "ds-rail-item",
              "aria-current": c.id === current.id ? "true" : "false",
              onClick: () => {
                state.compId = c.id;
                render();
              }
            },
            [el("span", { class: "ds-rail-item-title", text: c.name })]
          )
        );
      }
      rail.appendChild(grp);
    }

    rail.appendChild(
      el("div", { class: "ds-rail-divider" }, [
        el("button", {
          type: "button",
          class: "ds-rail-link",
          text: `Phase 2 待迁移 (${(dsData.registry.backlog || []).length}) →`,
          onClick: () => {
            state.topTab = "audit";
            location.hash = "audit";
            render();
          }
        })
      ])
    );

    const header = el("header", { class: "ds-doc-header" }, [
      el("div", { class: "ds-doc-header-row" }, [
        el("h1", { text: `${current.name} · ${current.zhName}` }),
        current.figma?.url
          ? el("a", {
              class: "ds-secondary-btn",
              href: current.figma.url,
              target: "_blank",
              rel: "noopener noreferrer",
              text: `Open in Figma (${current.figma.nodeId}) ↗`
            })
          : null
      ]),
      el("p", { class: "ds-doc-lead", text: current.summary }),
      el("div", {
        class: "ds-doc-meta",
        text: `${current.category} · Phase ${current.phase} (${current.status}) · 选择器 ${(current.selectors || []).join(", ")}`
      })
    ]);

    const subtabs = el(
      "div",
      { class: "ds-subtabs", role: "tablist" },
      [
        { id: "overview", label: "Overview 总览" },
        { id: "playground", label: "Playground 调参" },
        { id: "specs", label: "Specs & Figma" }
      ].map((t) =>
        el("button", {
          type: "button",
          role: "tab",
          class: "ds-subtab-btn",
          "aria-selected": state.compSubTab === t.id ? "true" : "false",
          text: t.label,
          onClick: () => {
            state.compSubTab = t.id;
            render();
          }
        })
      )
    );

    const panel =
      state.compSubTab === "overview"
        ? renderComponentOverview(current)
        : state.compSubTab === "playground"
          ? renderComponentPlayground(current)
          : renderComponentSpecs(current);

    return el("div", { class: "ds-workbench" }, [rail, el("div", { class: "ds-canvas-col" }, [header, subtabs, panel])]);
  }

  /* ------------------------------------------------------------------------
     Tab 3: Agent & Docs (Two-column workbench + 72ch Markdown sheet)
     ------------------------------------------------------------------------ */
  function appendInlineMd(parent, line) {
    const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let last = 0;
    let m;
    while ((m = tokenRe.exec(line)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(line.slice(last, m.index)));
      const tok = m[0];
      if (tok.startsWith("**") && tok.endsWith("**")) {
        parent.appendChild(el("strong", { text: tok.slice(2, -2) }));
      } else if (tok.startsWith("`") && tok.endsWith("`")) {
        parent.appendChild(el("code", { class: "ds-inline-code", text: tok.slice(1, -1) }));
      } else if (tok.startsWith("[")) {
        const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
        if (linkMatch) {
          const href = linkMatch[2];
          const safeHref = /^https?:\/\//i.test(href) ? href : "#";
          parent.appendChild(
            el("a", {
              href: safeHref,
              target: safeHref === "#" ? undefined : "_blank",
              rel: safeHref === "#" ? undefined : "noopener noreferrer",
              style: "color: var(--blue-9); text-decoration: underline;",
              text: linkMatch[1]
            })
          );
        } else {
          parent.appendChild(document.createTextNode(tok));
        }
      }
      last = m.index + tok.length;
    }
    if (last < line.length) parent.appendChild(document.createTextNode(line.slice(last)));
  }

  function renderSafeMarkdown(mdText) {
    const container = el("div", { class: "ds-doc-content" });
    const lines = String(mdText || "").split(/\r?\n/);
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        i += 1;
        continue;
      }
      if (line.trim() === "---") {
        container.appendChild(el("hr", { style: "border:0; border-top:var(--stroke-1) solid var(--neutral-3); width:100%;" }));
        i += 1;
        continue;
      }
      if (line.startsWith("```")) {
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        container.appendChild(el("pre", { class: "ds-code-pre", style: "border:var(--stroke-1) solid var(--neutral-3); border-radius:var(--radius-8);", text: codeLines.join("\n") }));
        continue;
      }
      if (line.startsWith("### ")) {
        const h = el("h3");
        appendInlineMd(h, line.slice(4));
        container.appendChild(h);
        i += 1;
        continue;
      }
      if (line.startsWith("## ")) {
        const h = el("h2");
        appendInlineMd(h, line.slice(3));
        container.appendChild(h);
        i += 1;
        continue;
      }
      if (line.startsWith("# ")) {
        const h = el("h1");
        appendInlineMd(h, line.slice(2));
        container.appendChild(h);
        i += 1;
        continue;
      }
      if (line.startsWith("> ")) {
        const bq = el("blockquote");
        appendInlineMd(bq, line.slice(2));
        container.appendChild(bq);
        i += 1;
        continue;
      }
      if (line.startsWith("|")) {
        const tableLines = [];
        while (i < lines.length && lines[i].startsWith("|")) {
          tableLines.push(lines[i]);
          i += 1;
        }
        if (tableLines.length >= 2) {
          const splitRow = (r) => r.slice(1, -1).split("|").map((c) => c.trim());
          const headers = splitRow(tableLines[0]);
          const bodyRows = tableLines.slice(2).map(splitRow);
          const thead = el("thead", {}, el("tr", {}, headers.map((h) => {
            const th = el("th");
            appendInlineMd(th, h);
            return th;
          })));
          const tbody = el("tbody", {}, bodyRows.map((cols) =>
            el("tr", {}, cols.map((c) => {
              const td = el("td");
              appendInlineMd(td, c);
              return td;
            }))
          ));
          container.appendChild(el("div", { class: "ds-table-wrap" }, el("table", { class: "ds-table" }, [thead, tbody])));
          continue;
        }
      }
      if (/^[-*] /.test(line) || /^\d+\. /.test(line)) {
        const ordered = /^\d+\. /.test(line);
        const listEl = el(ordered ? "ol" : "ul");
        while (i < lines.length && (/^[-*] /.test(lines[i]) || /^\d+\. /.test(lines[i]))) {
          const li = el("li");
          appendInlineMd(li, lines[i].replace(/^([-*]|\d+\.) /, ""));
          listEl.appendChild(li);
          i += 1;
        }
        container.appendChild(listEl);
        continue;
      }

      const p = el("p");
      appendInlineMd(p, line);
      container.appendChild(p);
      i += 1;
    }

    return container;
  }

  function renderAgentDocs() {
    const docItems = [
      { path: "docs/DESIGN.md", title: "DESIGN.md", desc: "三层 Token 与视觉体系规范" },
      { path: "docs/COMPONENTS.md", title: "COMPONENTS.md", desc: "组件 API 与无障碍规范" },
      { path: "docs/ICONS.md", title: "ICONS.md", desc: "图标生成、复用与入库" },
      { path: "AGENTS.md", title: "AGENTS.md", desc: "项目根目录 Agent 协作约束" },
      { path: ".agents/rules/workbench-design-system.md", title: "workbench-design-system.md", desc: "Antigravity 项目级规则" },
      { path: "tokens/semantic-export.json", title: "semantic-export.json", desc: "Figma 05-Semantic 批量回写清单" },
      { path: "tokens/tokens.json", title: "tokens.json (W3C)", desc: "W3C Design Tokens JSON" }
    ];

    const currentItem = docItems.find((d) => d.path === state.docPath) || docItems[0];
    const rawContent =
      currentItem.path === "tokens/tokens.json"
        ? JSON.stringify(dsData.tokens.tree, null, 2)
        : currentItem.path === "tokens/semantic-export.json"
          ? JSON.stringify(dsData.semanticTokens?.exportJson || {}, null, 2)
          : dsData.docs[currentItem.path] || "";

    const rail = el("aside", { class: "ds-rail", "aria-label": "规范与规则文件列表" }, [
      el("div", { class: "ds-rail-group" }, [
        el("div", { class: "ds-rail-label", text: "项目级文档与规则" }),
        ...docItems.map((d) =>
          el(
            "button",
            {
              type: "button",
              class: "ds-rail-item",
              "aria-current": d.path === currentItem.path ? "true" : "false",
              onClick: () => {
                state.docPath = d.path;
                render();
              }
            },
            [el("span", { class: "ds-rail-item-title", text: d.title })]
          )
        )
      ])
    ]);

    const bytes = new Blob([rawContent]).size;
    const header = el("header", { class: "ds-doc-header" }, [
      el("div", { class: "ds-doc-header-row" }, [
        el("h1", { text: currentItem.title }),
        el("div", { class: "ds-controls-right" }, [
          el(
            "div",
            { class: "ds-segmented", role: "group", "aria-label": "文档展示格式" },
            [
              { id: "rendered", label: "Rendered" },
              { id: "raw", label: "Raw 源码" }
            ].map((m) =>
              el("button", {
                type: "button",
                text: m.label,
                "aria-pressed": state.docMode === m.id ? "true" : "false",
                onClick: () => {
                  state.docMode = m.id;
                  render();
                }
              })
            )
          ),
          el("button", {
            type: "button",
            class: "ds-secondary-btn",
            text: "复制全文",
            onClick: () => copyText(rawContent, currentItem.title)
          })
        ])
      ]),
      el("div", { class: "ds-doc-meta", text: `${currentItem.path} · ${bytes} bytes · ${currentItem.desc}` })
    ]);

    const viewerBody =
      state.docMode === "raw" || currentItem.path.endsWith(".json")
        ? el("pre", { class: "ds-code-pre", style: "border:var(--stroke-1) solid var(--neutral-3); border-radius:var(--radius-8);", text: rawContent })
        : renderSafeMarkdown(rawContent);

    return el("div", { class: "ds-workbench" }, [rail, el("div", { class: "ds-canvas-col" }, [header, viewerBody])]);
  }

  /* ------------------------------------------------------------------------
     Tab 4: Audit & Phase 2 Backlog (Metrics Strip + Horizontal Rules)
     ------------------------------------------------------------------------ */
  function renderAudit() {
    const audit = dsData.audit || {};
    const summary = audit.summary || {};

    const checkRows = (audit.registryChecks || []).map((r) =>
      el("tr", {}, [
        el("td", { text: `${r.name} (${r.zhName})` }),
        el("td", { class: "ds-mono", text: String(r.selectorCount) }),
        el("td", { class: "ds-mono", text: String(r.tokenCount) }),
        el("td", { text: r.missingTokens.length === 0 && r.missingSelectors.length === 0 ? "PASS" : "ERROR" }),
        el("td", {}, r.figmaUrl ? el("a", { href: r.figmaUrl, target: "_blank", rel: "noopener noreferrer", style: "color:var(--blue-9);", text: "定位节点 ↗" }) : "缺失")
      ])
    );

    const backlog = dsData.registry.backlog || [];

    return el("div", { class: "ds-single-col" }, [
      el("header", { class: "ds-doc-header" }, [
        el("h1", { text: "规范校验与演进路线图" }),
        el("p", {
          class: "ds-doc-lead",
          text: "由 node scripts/sync-ds.mjs 与 node scripts/audit-ds.mjs 自动产出，确保工作台 Demo 与设计系统保持单源一致。"
        })
      ]),
      el("div", { class: "ds-metrics-strip" }, [
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "校验状态" }),
          el("strong", { class: "ds-metric-value", "data-tone": audit.passed ? "pass" : "warn", text: audit.passed ? "PASS" : "FAIL" })
        ]),
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "语义变量 / 纯度错误" }),
          el("strong", { class: "ds-metric-value", "data-tone": (summary.semanticPurityErrors ?? 0) === 0 ? "pass" : "warn", text: `${summary.semanticTokenCount ?? 0} / ${summary.semanticPurityErrors ?? 0}` })
        ]),
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "Figma 原语 / 阴影" }),
          el("strong", { class: "ds-metric-value", "data-tone": "accent", text: `${summary.figmaTotalVariables ?? 0} / ${summary.figmaEffectStyles ?? 0}` })
        ]),
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "Demo 绑定 / 漂移" }),
          el("strong", { class: "ds-metric-value", "data-tone": (summary.figmaDriftCount ?? 0) === 0 ? "pass" : "warn", text: `${summary.demoBoundToFigmaCount ?? 0} / ${summary.figmaDriftCount ?? 0}` })
        ]),
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "共享层硬编码 Hex" }),
          el("strong", { class: "ds-metric-value", "data-tone": summary.strictHexCount === 0 ? "pass" : "warn", text: String(summary.strictHexCount ?? 0) })
        ]),
        el("div", { class: "ds-metric-cell" }, [
          el("span", { class: "ds-metric-label", text: "已纳管 / 待迁移" }),
          el("strong", { class: "ds-metric-value", "data-tone": "accent", text: `${summary.phase1Components ?? 6} / ${summary.phase2Backlog ?? 12}` })
        ])
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h2", { text: "图标库一致性" }),
          el("a", { class: "ds-text-link", href: "#icons", text: "打开 Icons →" })
        ]),
        el("p", {class:"ds-doc-lead", text:audit.icons?.error || `${audit.icons?.total} 个图形已校验 · ${audit.icons?.unlinked} 个尚未关联 Figma 组件 · 核对路径、重名、Demo 引用与生成结果`})
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h2", { text: "Phase 1 组件单源一致性检测" }),
          el("span", { class: "ds-section-stat", text: `styles.css 待收敛历史 Hex: ${summary.legacyStylesHexCount ?? 0} 处` })
        ]),
        el("div", { class: "ds-table-wrap" }, [
          el("table", { class: "ds-table" }, [
            el("thead", {}, el("tr", {}, [el("th", { text: "组件" }), el("th", { text: "选择器数" }), el("th", { text: "Token 数" }), el("th", { text: "状态" }), el("th", { text: "Figma 映射" })])),
            el("tbody", {}, checkRows)
          ])
        ])
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [el("h2", { text: "双向同步命令行工作流" })]),
        el("div", { class: "ds-code-panel" }, [
          el("div", { class: "ds-code-head" }, [
            el("span", { class: "ds-mono", text: "每次修改 tokens / core.css / registry.json 后执行" }),
            el("button", {
              type: "button",
              class: "ds-secondary-btn",
              text: "复制命令",
              onClick: () => copyText("node scripts/sync-ds.mjs && node scripts/audit-ds.mjs", "同步校验命令")
            })
          ]),
          el("pre", { class: "ds-code-pre", text: "node scripts/sync-ds.mjs && node scripts/audit-ds.mjs" })
        ])
      ]),
      el("section", { class: "ds-section" }, [
        el("div", { class: "ds-section-head" }, [
          el("h2", { text: "Phase 2 待标准化组件清单" }),
          el("span", { class: "ds-section-stat", text: `${backlog.length} 个模块` })
        ]),
        el(
          "div",
          { class: "ds-backlog-list" },
          backlog.map((b) =>
            el("div", { class: "ds-backlog-item" }, [
              el("div", { class: "ds-backlog-item-top" }, [
                el("strong", { text: `${b.name} · ${b.zhName}` }),
                el("span", { class: "ds-muted-meta", text: b.category })
              ]),
              el("div", { class: "ds-muted-meta", text: b.notes }),
              el("div", { class: "ds-mono", style: "color:var(--neutral-8);", text: (b.currentSelectors || []).join(", ") })
            ])
          )
        )
      ])
    ]);
  }

  /* ------------------------------------------------------------------------
     Root Router & Renderer
     ------------------------------------------------------------------------ */
  function render() {
    syncNavTabs();
    clearEl(mainEl);
    if (state.topTab === "foundations") mainEl.appendChild(renderFoundations());
    else if (state.topTab === "components") mainEl.appendChild(renderComponents());
    else if (state.topTab === "icons") mainEl.appendChild(window.renderIconStudio({
      el, copyText, showToast, dsData,
      openGuide() { state.docPath = "docs/ICONS.md"; location.hash = "agent-docs"; }
    }));
    else if (state.topTab === "agent-docs") mainEl.appendChild(renderAgentDocs());
    else mainEl.appendChild(renderAudit());
  }

  window.addEventListener("hashchange", () => {
    state.topTab = parseHashTab();
    render();
  });

  document.querySelectorAll("[data-ds-tab]").forEach((a) => {
    a.addEventListener("click", () => {
      state.topTab = a.getAttribute("data-ds-tab");
    });
  });

  render();
})();
