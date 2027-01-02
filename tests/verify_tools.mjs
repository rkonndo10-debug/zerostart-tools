import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

const cfgApi = require(path.join(rootDir, "rakuten-config.js"));
const tools = require(path.join(rootDir, "app.js"));

// 1. Test rakuten-config.js URL generation (directUrl verbatim, fallback, a_id, Zenn links)
{
  const liveItem = cfgApi.ZEROSTART_CONFIG.curatedItems[0];
  assert.equal(cfgApi.buildRakutenLink(liveItem), "https://a.r10.to/h8aFxM");
  assert.equal(cfgApi.buildRakutenLink(cfgApi.ZEROSTART_CONFIG.curatedItems[1]), "https://a.r10.to/hgUZDM");
  assert.equal(cfgApi.buildRakutenLink(cfgApi.ZEROSTART_CONFIG.curatedItems[2]), "https://a.r10.to/hPjZGv");
  assert.equal(cfgApi.buildRakutenLink(cfgApi.ZEROSTART_CONFIG.curatedItems[3]), "https://a.r10.to/hPC5Mb");

  const fallbackItem = { ...liveItem, directUrl: "" };
  const fallbackUrl = cfgApi.buildRakutenLink(fallbackItem, { rakutenAffiliateId: "" });
  assert.ok(fallbackUrl.startsWith("https://books.rakuten.co.jp/search?sitem="));

  const affUrl = cfgApi.buildRakutenLink(fallbackItem, { rakutenAffiliateId: "abc123.def456" });
  assert.ok(affUrl.startsWith("https://hb.afl.rakuten.co.jp/hgc/abc123.def456/?pc="));
  assert.ok(affUrl.includes("books.rakuten.co.jp"));

  const directItem = { ...fallbackItem, directUrl: "https://a.r10.to/hTest123" };
  assert.equal(cfgApi.buildRakutenLink(directItem, { rakutenAffiliateId: "abc" }), "https://a.r10.to/hTest123");

  assert.equal(cfgApi.buildZennBookUrl({ ...cfgApi.ZEROSTART_CONFIG, zennUsername: "" }), "https://zenn.dev/");
  assert.equal(
    cfgApi.buildZennBookUrl({ ...cfgApi.ZEROSTART_CONFIG, zennUsername: "@gitbook" }),
    "https://zenn.dev/gitbook/books/ai-agent-workflow-2027"
  );
  assert.equal(
    cfgApi.buildZennArticleUrl("2027-ai-agent-zero-cost-stack", { zennUsername: "gitbook" }),
    "https://zenn.dev/gitbook/articles/2027-ai-agent-zero-cost-stack"
  );
}

// 2. Test Tool 1: AI Subscription Cost Simulator
{
  const res = tools.analyzeSubscriptionStack(
    ["google_ai_pro", "chatgpt_plus", "perplexity_pro"],
    "automation"
  );
  assert.equal(res.currentMonthly, 8900);
  assert.equal(res.recommendedMonthly, 2900);
  assert.equal(res.monthlySavings, 6000);
  assert.equal(res.annualSavings, 72000);
  assert.ok(res.advice.some((a) => a.includes("Perplexity")));
}

// 3. Test Tool 2: Prompt Builder
{
  const prompt = tools.buildDelegationPrompt({
    agent: "Gemini Task",
    goal: "週次要約",
    schedule: "毎週金曜",
    outputFormat: "箇条書き",
    gate: "level2",
    guardNoPii: true,
    guardPrimarySource: true,
    guardNoExternalWrite: true,
    guardZeroBudget: true,
  });
  assert.ok(prompt.includes("Level 2"));
  assert.ok(prompt.includes("個人情報"));
  assert.ok(prompt.includes("一次情報URL"));
}

// 4. Test Tool 3: Client-side Japanese PII Scanner (full-width, paren, evil-example bypass)
{
  const clean = tools.scanJapanesePii("テスト記事: noreply@example.com 注文ID ORD-20261226");
  assert.equal(clean.passed, true);

  const phoneFull = "連絡先: " + ["０９０", "１２３４", "５６７８"].join("ー");
  const phoneParen = "代表: 03(" + "1234" + ")" + "5678";
  const evilMail = "連絡: user" + "@" + "evil-example.com";
  const addr = "住所: " + "東京都" + " " + "渋谷区" + " " + "道玄坂" + " " + "1-2-3";
  const mynum = "マイナンバー " + ["1234", "5678", "9012"].join(" ");

  const dirty = tools.scanJapanesePii([phoneFull, phoneParen, evilMail, addr, mynum].join("\n"));
  assert.equal(dirty.passed, false);
  const codes = new Set(dirty.findings.map((f) => f.code));
  assert.ok(codes.has("PII_PHONE"), "Must catch full-width and paren JP phone");
  assert.ok(codes.has("PII_EMAIL"), "Must catch evil-example.com suffix bypass");
  assert.ok(codes.has("PII_JP_ADDRESS"), "Must catch spaced JP address");
  assert.ok(codes.has("PII_MYNUMBER"), "Must catch spaced 12-digit MyNumber");
}

// 5. Verify HTML structural & stealth-marketing compliance (index + standalone article)
{
  const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const h1Matches = html.match(/<h1[\s>]/g) || [];
  assert.equal(h1Matches.length, 1, "Must have exactly one <h1>");
  assert.ok(html.includes("PR / 広告"), "Must clearly disclose PR/Rakuten Affiliate");
  assert.ok(html.includes("rakuten-config.js"), "Must load rakuten-config.js");
  assert.ok(html.includes("app.js"), "Must load app.js");
  assert.ok(html.includes("./articles/python-automation-workflow-guide.html"), "Must link standalone article");

  const artHtml = fs.readFileSync(path.join(rootDir, "articles", "python-automation-workflow-guide.html"), "utf8");
  const artH1 = artHtml.match(/<h1[\s>]/g) || [];
  assert.equal(artH1.length, 1, "Standalone article must have exactly one <h1>");
  assert.ok(artHtml.includes("PR / 広告"), "Standalone article must disclose PR");
  assert.ok(artHtml.includes("https://a.r10.to/h8aFxM"), "Standalone article must include unmodified official Rakuten URL");
  assert.ok(artHtml.includes("https://docs.python.org/3/library/codecs.html"), "Standalone article must cite official Python docs");
  assert.ok(artHtml.includes("2027年1月2日確認"), "Standalone article must include verification date");
}

console.log("ALL zerostart-tools VERIFICATION CHECKS PASSED (5/5 groups)");
