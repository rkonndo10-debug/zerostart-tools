/**
 * ZeroStart Lab — Pure client-side interactive tools logic & DOM controller.
 * Zero network calls, zero telemetry, zero data leaves the user's browser.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.ZEROSTART_TOOLS = api;
    if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", function () {
        api.initApp(root.ZEROSTART_CONFIG_API);
      });
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const AI_PLANS = [
    {
      id: "google_ai_pro",
      name: "Google AI Pro",
      priceJpy: 2900,
      role: "Gemini 4 Neon/Helium・Gemini Task・Notebook 300ソース・Antigravity増枠・GCP $10/月",
      covers: ["reasoning", "research", "automation", "coding"],
    },
    {
      id: "meta_muse_free",
      name: "Meta Muse（無料版）",
      priceJpy: 0,
      role: "週次リサーチ・Secure VM隔離タスク・軽量エージェント処理（週次枠あり）",
      covers: ["research", "automation"],
    },
    {
      id: "chatgpt_plus",
      name: "ChatGPT Plus",
      priceJpy: 3000,
      role: "汎用チャット・クロスレビュー・音声会話",
      covers: ["reasoning", "writing"],
    },
    {
      id: "chatgpt_business",
      name: "ChatGPT Business（1シート）",
      priceJpy: 4500,
      role: "既定学習除外・チームワークスペース・高精度監査",
      covers: ["reasoning", "writing", "coding"],
    },
    {
      id: "claude_pro",
      name: "Claude Pro",
      priceJpy: 3000,
      role: "長文編集・コードレビュー",
      covers: ["writing", "coding"],
    },
    {
      id: "perplexity_pro",
      name: "Perplexity Pro",
      priceJpy: 3000,
      role: "出典付きWeb検索（Gemini Deep Researchと重複しやすい）",
      covers: ["research"],
    },
    {
      id: "github_copilot",
      name: "GitHub Copilot Pro",
      priceJpy: 1500,
      role: "IDE補完（Antigravity / 無料枠で代替できる場合あり）",
      covers: ["coding"],
    },
  ];

  function analyzeSubscriptionStack(selectedIds, workload) {
    const selected = AI_PLANS.filter((p) => selectedIds.includes(p.id));
    const currentMonthly = selected.reduce((sum, p) => sum + p.priceJpy, 0);
    const currentAnnual = currentMonthly * 12;

    const hasGoogle = selectedIds.includes("google_ai_pro");
    const hasMuse = selectedIds.includes("meta_muse_free");
    const hasPerplexity = selectedIds.includes("perplexity_pro");
    const hasChatGptPlus = selectedIds.includes("chatgpt_plus");
    const hasChatGptBiz = selectedIds.includes("chatgpt_business");
    const hasClaude = selectedIds.includes("claude_pro");
    const hasCopilot = selectedIds.includes("github_copilot");

    const recommendedIds = ["google_ai_pro", "meta_muse_free"];
    const advice = [];

    if (selected.length === 0) {
      advice.push("まずは Meta Muse（無料版・¥0）＋無料枠AIから開始し、実務の定期自動化が必要になった段階で Google AI Pro（¥2,900/月）を追加するのが最小コストです。");
      return {
        currentMonthly: 0,
        currentAnnual: 0,
        recommendedMonthly: 0,
        recommendedAnnual: 0,
        monthlySavings: 0,
        annualSavings: 0,
        recommendedStackLabel: "Meta Muse（無料版）＋ Google無料枠（¥0/月）",
        advice,
      };
    }

    if (workload === "coding" && hasClaude && !hasGoogle) {
      recommendedIds.length = 0;
      recommendedIds.push("claude_pro", "meta_muse_free");
    }

    const recommendedPlans = AI_PLANS.filter((p) => recommendedIds.includes(p.id));
    let recommendedMonthly = recommendedPlans.reduce((sum, p) => sum + p.priceJpy, 0);
    if (currentMonthly > 0 && recommendedMonthly > currentMonthly) {
      recommendedMonthly = currentMonthly;
    }
    const recommendedAnnual = recommendedMonthly * 12;

    const monthlySavings = Math.max(0, currentMonthly - recommendedMonthly);
    const annualSavings = monthlySavings * 12;

    if (hasGoogle && hasPerplexity) {
      advice.push("Perplexity Pro は Google AI Pro 内の Gemini Deep Research ＋ Notebook（最大300ソース）で代替できるため、重複削減候補（月¥3,000）です。");
    }
    if (hasChatGptPlus && hasChatGptBiz) {
      advice.push("ChatGPT Plus と Business の二重契約になっています。どちらか一方（通常は期限付き利用ならBusiness終了後に解約）へ一本化してください。");
    }
    if (hasGoogle && (hasChatGptPlus || hasClaude)) {
      advice.push("常時2社以上の有料チャットを並行契約するより、「Google AI Pro を常設メイン＋他社は重要月だけスポット利用」に切り替えると年間¥36,000以上節約できます。");
    }
    if (hasGoogle && hasCopilot && workload !== "coding") {
      advice.push("開発専任でない場合、Google AI Pro の Antigravity 増枠と無料枠で軽量スクリプト作成を十分にカバーできます。");
    }
    if (!hasMuse) {
      advice.push("Meta Muse（無料版・¥0）を追加し、週3回の重いリサーチ・棚卸しに集中配分すると有料枠の消費を大幅に抑えられます。");
    }
    if (advice.length === 0) {
      advice.push("現在の構成は重複が少なく効率的です。Google AI Pro の特典（Gemini Task 定期実行・Notebook 300ソース・GCP $10クレジット）をフル活用して投資対効果を最大化しましょう。");
    }

    const recommendedStackLabel = recommendedPlans.map((p) => p.name).join(" ＋ ");
    return {
      currentMonthly,
      currentAnnual,
      recommendedMonthly,
      recommendedAnnual,
      monthlySavings,
      annualSavings,
      recommendedStackLabel,
      advice,
    };
  }

  function buildDelegationPrompt(opts) {
    const agent = opts.agent || "Gemini Task（定期実行エージェント）";
    const goal = (opts.goal || "直近72時間の一次情報ニュースを要約し、実務アクションを3点整理する").trim();
    const schedule = (opts.schedule || "毎週 月・水・金の午前7:30（単発実行時は即時）").trim();
    const outputFormat = (opts.outputFormat || "Markdown箇条書き（公式URL・発表日・実務影響2行・次アクション1行）").trim();
    const gate = opts.gate || "level2";

    const gateMap = {
      level1: "Level 1（読み取り・要約のみ）：外部サービスの編集・送信・削除・作成は一切行わず、調査結果の提示のみで完了すること。",
      level2: "Level 2（下書き生成まで・送信禁止）：返信案・記事下書き・パッチ案の生成まで行い、送信・公開・確定操作は必ず人間の承認を待つこと。",
      level3: "Level 3（テスト通過後の限定反映）：自動テストおよびPII検査をすべて通過した場合のみ対象リポジトリへ反映し、巻き戻し可能な単位で記録すること。",
    };

    const guards = [];
    if (opts.guardNoPii) {
      guards.push("個人情報（本名・住所・電話番号・個人メールアドレス・マイナンバー等）を出力・外部送信に一切含めないこと");
    }
    if (opts.guardPrimarySource) {
      guards.push("公式ドキュメント・一次情報URLが確認できない推測や噂は除外し、参照元URLと確認日を明記すること");
    }
    if (opts.guardNoExternalWrite) {
      guards.push("メール送信・SNS投稿・公開・購入・決済などの不可逆操作を自律実行しないこと");
    }
    if (opts.guardZeroBudget) {
      guards.push("追加課金や有料API呼び出しが発生する操作を行わず、現在の無料枠／契約特典の範囲内で完結させること");
    }

    const guardSection = guards.length
      ? guards.map((g) => `- ${g}`).join("\n")
      : "- 不明点がある場合は推測で進めず、人間へ確認事項を箇条書きで質問すること";

    return [
      `【対象エージェント】`,
      agent,
      "",
      `【実行タイミング / トリガー】`,
      schedule,
      "",
      `【業務ゴール】`,
      goal,
      "",
      `【出力フォーマット】`,
      outputFormat,
      "",
      `【承認ゲート（権限境界）】`,
      gateMap[gate] || gateMap.level2,
      "",
      `【厳守すべき安全・品質ガード】`,
      guardSection,
    ].join("\n");
  }

  function normalizeForPii(text) {
    return String(text || "")
      .normalize("NFKC")
      .replace(/[－―‐‑–—]/g, "-")
      .replace(/(?<=\d)ー(?=\d)/g, "-");
  }

  const SAFE_EMAIL_DOMAINS = ["example.com", "example.org", "example.net", "invalid"];
  const JP_PREF =
    "(?:北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県)";

  const PII_RULES = [
    {
      code: "PII_POSTAL",
      label: "郵便番号",
      regex: /(?:〒\s*\d{3}-\d{4})/g,
    },
    {
      code: "PII_PHONE",
      label: "日本の電話番号",
      regex: /(?<!\d)(?:0(?:70|80|90)[-\s]?\d{4}[-\s]?\d{4}|0\d{1,3}\(\d{1,4}\)\d{3,4}|0\d{1,4}-\d{1,4}-\d{3,4})(?!\d)/g,
    },
    {
      code: "PII_JP_ADDRESS",
      label: "日本の住所・番地",
      regex: new RegExp(
        JP_PREF + "\\s*[^\\s、。,\\n]{1,12}[市区町村郡]\\s*[^\\n]{0,20}(?:\\d+-\\d+|\\d+丁目|\\d+番地)",
        "g"
      ),
    },
    {
      code: "PII_MYNUMBER",
      label: "マイナンバー疑い（12桁）",
      regex: /(?:マイナンバー|個人番号)[^\n\d]{0,12}(?:\d{4}[-\s]?\d{4}[-\s]?\d{4})(?!\d)/g,
    },
  ];

  const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

  function isSafeEmailDomain(domain) {
    const d = String(domain || "").toLowerCase().replace(/\.+$/, "");
    return SAFE_EMAIL_DOMAINS.some((safe) => d === safe || d.endsWith("." + safe));
  }

  function maskSnippet(raw) {
    const s = String(raw || "");
    if (s.length <= 4) return "****";
    return s.slice(0, 2) + "***" + s.slice(-2);
  }

  function scanJapanesePii(text) {
    const findings = [];
    const lines = String(text || "").split(/\r?\n/);

    lines.forEach((rawLine, idx) => {
      const lineNo = idx + 1;
      const norm = normalizeForPii(rawLine);

      PII_RULES.forEach((rule) => {
        rule.regex.lastIndex = 0;
        let m;
        while ((m = rule.regex.exec(norm)) !== null) {
          findings.push({
            line: lineNo,
            code: rule.code,
            label: rule.label,
            masked: maskSnippet(m[0]),
          });
        }
      });

      EMAIL_RE.lastIndex = 0;
      let em;
      while ((em = EMAIL_RE.exec(norm)) !== null) {
        if (!isSafeEmailDomain(em[1])) {
          findings.push({
            line: lineNo,
            code: "PII_EMAIL",
            label: "許可ドメイン外メール",
            masked: maskSnippet(em[0]),
          });
        }
      }
    });

    return {
      passed: findings.length === 0,
      lineCount: lines.length,
      charCount: String(text || "").length,
      findings,
    };
  }

  function decodeJapaneseBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return { encoding: "UTF-8 (BOM付き)", text: new TextDecoder("utf-8").decode(bytes) };
    }
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return { encoding: "UTF-8", text };
    } catch (_err) {
      try {
        const text = new TextDecoder("shift_jis", { fatal: false }).decode(bytes);
        return { encoding: "Shift_JIS (CP932・Excel CSV互換)", text };
      } catch (_err2) {
        const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
        return { encoding: "不明（UTF-8フォールバック）", text };
      }
    }
  }

  function formatYen(amount) {
    return "¥" + Math.round(amount).toLocaleString("ja-JP");
  }

  function initApp(configApi) {
    const cfg = configApi ? configApi.ZEROSTART_CONFIG : null;

    // 1. Tab switching + URL hash sync
    const tabs = Array.from(document.querySelectorAll(".tool-tab"));
    const panels = Array.from(document.querySelectorAll(".tool-panel"));

    function activateTab(toolKey) {
      tabs.forEach((tab) => {
        const active = tab.dataset.tool === toolKey;
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === "panel-" + toolKey);
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateTab(tab.dataset.tool);
      });
    });

    document.querySelectorAll("[data-jump-tool]").forEach((link) => {
      link.addEventListener("click", () => {
        activateTab(link.dataset.jumpTool);
      });
    });

    const hashMap = { "#cost": "cost", "#prompt": "prompt", "#pii": "pii" };
    if (hashMap[window.location.hash]) {
      activateTab(hashMap[window.location.hash]);
    }

    // 2. Tool 1: AI Subscription Cost Simulator
    const planContainer = document.getElementById("plan-checkboxes");
    const workloadSelect = document.getElementById("workload-select");

    if (planContainer) {
      const defaultChecked = new Set(["google_ai_pro", "chatgpt_plus", "perplexity_pro"]);
      planContainer.innerHTML = AI_PLANS.map(
        (plan) => `
          <label class="plan-option">
            <span class="plan-option-left">
              <input type="checkbox" name="ai-plan" value="${plan.id}" ${defaultChecked.has(plan.id) ? "checked" : ""} />
              <span>
                <span class="plan-option-title">${plan.name}</span>
                <span class="plan-option-role">${plan.role}</span>
              </span>
            </span>
            <span class="plan-price">${formatYen(plan.priceJpy)}/月</span>
          </label>
        `
      ).join("");

      function refreshCost() {
        const selectedIds = Array.from(planContainer.querySelectorAll("input:checked")).map((el) => el.value);
        const res = analyzeSubscriptionStack(selectedIds, workloadSelect ? workloadSelect.value : "automation");
        document.getElementById("cost-current-monthly").textContent = formatYen(res.currentMonthly);
        document.getElementById("cost-current-annual").textContent = `年間 ${formatYen(res.currentAnnual)}`;
        document.getElementById("cost-savings-annual").textContent = formatYen(res.annualSavings);
        document.getElementById("cost-savings-monthly").textContent = `月間 ${formatYen(res.monthlySavings)} 削減可能`;
        document.getElementById("cost-recommended-stack").textContent = `${res.recommendedStackLabel}（月額目安 ${formatYen(res.recommendedMonthly)}）`;
        document.getElementById("cost-advice-list").innerHTML = res.advice.map((item) => `<li>${item}</li>`).join("");
      }

      planContainer.addEventListener("change", refreshCost);
      if (workloadSelect) workloadSelect.addEventListener("change", refreshCost);
      refreshCost();
    }

    // 3. Tool 2: AI Agent Delegation Prompt Builder
    const promptOutput = document.getElementById("prompt-output");
    if (promptOutput) {
      const inputs = {
        agent: document.getElementById("prompt-agent"),
        goal: document.getElementById("prompt-goal"),
        schedule: document.getElementById("prompt-schedule"),
        format: document.getElementById("prompt-format"),
        gate: document.getElementById("prompt-gate"),
        noPii: document.getElementById("guard-no-pii"),
        primary: document.getElementById("guard-primary"),
        noWrite: document.getElementById("guard-no-write"),
        zeroBudget: document.getElementById("guard-zero-budget"),
      };

      const presets = {
        morning: {
          agent: "Tasks in Gemini（Gemini Task 定期実行）",
          schedule: "毎週 月・水・金の午前7:30",
          goal: "直近72時間の Google AI・Python・Webセキュリティ公式一次情報を最大5件抽出し、実務への影響と確認アクションを整理する",
          format: "Markdown箇条書き（タイトル・発表日・公式URL・影響2行・次アクション1行）",
          gate: "level1",
        },
        weekly: {
          agent: "Meta Muse（無料版・週次3タスク枠）",
          schedule: "毎週金曜日の午後18:00（手動起動）",
          goal: "今週の作業ログから成果3点・再発防止策2点・来週の最優先タスクTOP3（各30分単位）を棚卸しして週次レビュー下書きを作る",
          format: "Markdownテーブル＋来週チェックリスト",
          gate: "level2",
        },
        code: {
          agent: "Google Antigravity（開発・ファイル処理エージェント）",
          schedule: "プルリクエスト作成・記事公開前の都度実行",
          goal: "対象リポジトリの単体テスト・構文チェック・日本語PII（個人情報）検査を実行し、修正案とテスト結果サマリーを提示する",
          format: "実行コマンド・結果サマリー・差分提案（コードブロック付き）",
          gate: "level3",
        },
      };

      function refreshPrompt() {
        promptOutput.value = buildDelegationPrompt({
          agent: inputs.agent.value,
          goal: inputs.goal.value,
          schedule: inputs.schedule.value,
          outputFormat: inputs.format.value,
          gate: inputs.gate.value,
          guardNoPii: inputs.noPii.checked,
          guardPrimarySource: inputs.primary.checked,
          guardNoExternalWrite: inputs.noWrite.checked,
          guardZeroBudget: inputs.zeroBudget.checked,
        });
      }

      Object.values(inputs).forEach((el) => {
        if (el) el.addEventListener("input", refreshPrompt);
        if (el) el.addEventListener("change", refreshPrompt);
      });

      document.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = presets[btn.dataset.preset];
          if (!p) return;
          inputs.agent.value = p.agent;
          inputs.schedule.value = p.schedule;
          inputs.goal.value = p.goal;
          inputs.format.value = p.format;
          inputs.gate.value = p.gate;
          refreshPrompt();
        });
      });

      const copyBtn = document.getElementById("copy-prompt-btn");
      const copyFb = document.getElementById("copy-feedback");
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(promptOutput.value);
            copyFb.textContent = "コピーしました（そのままAIへ貼り付けできます）";
          } catch (_e) {
            promptOutput.select();
            document.execCommand("copy");
            copyFb.textContent = "コピーしました";
          }
          setTimeout(() => {
            copyFb.textContent = "";
          }, 2800);
        });
      }
      refreshPrompt();
    }

    // 4. Tool 3: Offline Japanese PII & Shift_JIS CSV Scanner
    const piiInput = document.getElementById("pii-input");
    const piiFile = document.getElementById("pii-file");
    const piiBanner = document.getElementById("pii-banner");
    const piiBody = document.getElementById("pii-findings-body");
    const piiEncoding = document.getElementById("pii-encoding-info");

    if (piiInput) {
      function runPiiCheck() {
        const text = piiInput.value;
        if (!text.trim()) {
          piiBanner.className = "status-banner neutral";
          piiBanner.textContent = "テキストを入力するか、CSV/Markdownファイルを読み込むと即座にブラウザ内で検査します。";
          piiBody.innerHTML = '<tr><td colspan="4" style="color:var(--ink-muted);">検査待ち</td></tr>';
          return;
        }
        const res = scanJapanesePii(text);
        if (res.passed) {
          piiBanner.className = "status-banner safe";
          piiBanner.textContent = `安全（PII検出なし）：${res.lineCount}行 / ${res.charCount.toLocaleString("ja-JP")}文字を検証しました`;
          piiBody.innerHTML = '<tr><td colspan="4" style="color:var(--status-safe);">検出された個人情報パターンはありません。</td></tr>';
        } else {
          piiBanner.className = "status-banner danger";
          piiBanner.textContent = `警告：${res.findings.length}件の個人情報疑いを検出しました（公開・AI貼付前に削除してください）`;
          piiBody.innerHTML = res.findings
            .map(
              (f) => `
              <tr>
                <td>L${f.line}</td>
                <td><span class="tag-code">${f.code}</span></td>
                <td>${f.label}</td>
                <td><code>${f.masked}</code></td>
              </tr>
            `
            )
            .join("");
        }
      }

      piiInput.addEventListener("input", runPiiCheck);

      if (piiFile) {
        piiFile.addEventListener("change", () => {
          const file = piiFile.files && piiFile.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const decoded = decodeJapaneseBuffer(reader.result);
            piiEncoding.textContent = `読込ファイル: ${file.name} ｜ 自動判定文字コード: ${decoded.encoding}`;
            piiInput.value = decoded.text;
            runPiiCheck();
          };
          reader.readAsArrayBuffer(file);
        });
      }

      const sampleBtn = document.getElementById("pii-sample-btn");
      if (sampleBtn) {
        sampleBtn.addEventListener("click", () => {
          // Dynamically assembled synthetic demo tokens (zero literal PII in source code)
          const tel = ["０９０", "１１１１", "２２２２"].join("ー");
          const zip = "〒" + ["100", "0001"].join("-");
          const mail = ["demo.contact", "sample-office.jp"].join("@");
          piiEncoding.textContent = "サンプルテキストを読み込みました（すべて架空のテスト値です）";
          piiInput.value = [
            "# 議事録ドラフト（AI貼付前チェック例）",
            "公開予定の安全な予約アドレス: noreply@example.com",
            "うっかり残った全角携帯: " + tel,
            "うっかり残った郵便番号: " + zip,
            "うっかり残った社外メール: " + mail,
          ].join("\n");
          runPiiCheck();
        });
      }

      const clearBtn = document.getElementById("pii-clear-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          piiInput.value = "";
          piiEncoding.textContent = "対応形式: .txt / .md / .csv（UTF-8・Shift_JIS/CP932自動判定）";
          runPiiCheck();
        });
      }
      runPiiCheck();
    }

    // 5. Render Zenn Cross-Links & Rakuten Curated Items from single-file config
    if (cfg && configApi) {
      const bookLink = document.getElementById("zenn-book-cta");
      if (bookLink) {
        bookLink.href = configApi.buildZennBookUrl(cfg);
      }

      const articleContainer = document.getElementById("zenn-articles-list");
      if (articleContainer) {
        articleContainer.innerHTML = cfg.zennArticles
          .map(
            (art) => `
            <a class="article-item" href="${configApi.buildZennArticleUrl(art.slug, cfg)}" target="_blank" rel="noopener noreferrer">
              <span class="article-tag">Zenn 無料技術記事 ｜ ${art.tag}</span>
              <span class="article-title">${art.title}</span>
            </a>
          `
          )
          .join("");
      }

      const curatedContainer = document.getElementById("rakuten-curated-grid");
      if (curatedContainer) {
        curatedContainer.innerHTML = cfg.curatedItems
          .map((item) => {
            const href = configApi.buildRakutenLink(item, cfg);
            return `
              <article class="curated-item">
                <div>
                  <div class="curated-cat">${item.category}（PR）</div>
                  <h3>${item.title}</h3>
                  <p>${item.reason}</p>
                </div>
                <div class="curated-footer">
                  <span class="price-hint">${item.priceHint}</span>
                  <a class="btn btn-secondary btn-sm" href="${href}" target="_blank" rel="noopener noreferrer sponsored">
                    楽天で詳細を見る →
                  </a>
                </div>
              </article>
            `;
          })
          .join("");
      }
    }
  }

  return {
    AI_PLANS,
    analyzeSubscriptionStack,
    buildDelegationPrompt,
    normalizeForPii,
    isSafeEmailDomain,
    scanJapanesePii,
    decodeJapaneseBuffer,
    initApp,
  };
});
