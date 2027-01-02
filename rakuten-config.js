/**
 * GitBook — Single-file monetization & cross-link configuration
 *
 * 1) Rakuten Affiliate (Zero-KYC up to ¥3,000/month in Rakuten Cash):
 *    Paste your public Rakuten Affiliate ID (a_id) below, e.g.
 *      rakutenAffiliateId: "3f1a2b3c.4d5e6f7g.3f1a2b3d.8h9i0j1k"
 *    OR set `directUrl` on any curated item to an official link from
 *    https://affiliate.rakuten.co.jp/
 *
 * 2) Zenn Cross-Links (Zero-KYC Amazon Gift Card payout):
 *    Paste your Zenn username (without @) below to automatically wire
 *    every article and Paid Book link to your Zenn profile.
 */
(function (root, factory) {
  const exported = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  } else {
    root.ZEROSTART_CONFIG_API = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ZEROSTART_CONFIG = {
    siteUrl: "https://rkonndo10-debug.github.io/zerostart-tools/",
    // Zenn profile: https://zenn.dev/gitbook
    zennUsername: "gitbook",
    // Set your Rakuten Affiliate ID (a_id) once registered at affiliate.rakuten.co.jp
    rakutenAffiliateId: "",
    zennBook: {
      slug: "ai-agent-workflow-2027",
      title: "2027年版 動くAIエージェント実務自動化レシピ",
      subtitle: "Gemini 4・Gemini Task・Antigravity・Meta Museを安全に使い分ける実践ガイド",
      priceLabel: "¥300（第1〜2章 無料公開）",
      chaptersCount: 9,
    },
    zennArticles: [
      {
        slug: "python-shiftjis-utf8-csv-safe-loader",
        title: "日本の業務CSV（Shift_JIS/UTF-8 BOM）を文字化けゼロで安全に読み込むPython＆JS実装",
        tag: "Python / JS / CSV",
      },
      {
        slug: "2027-ai-agent-zero-cost-stack",
        title: "2027年AIエージェント最小コスト構成：Google AI Pro＋Meta Muse無料版の役割分担設計",
        tag: "構成設計",
      },
      {
        slug: "python-jp-pii-guard-tdd-pitfalls",
        title: "Pythonで日本語PII（個人情報）自動検査をTDD実装して踏んだ4つの落とし穴と対策",
        tag: "Python / セキュリティ",
      },
      {
        slug: "gemini-task-muse-safe-recipes-2027",
        title: "Gemini Task × Meta Muse無料版を安全に回す実務レシピ＆3段階コネクター権限設計",
        tag: "自動化レシピ",
      },
    ],
    curatedItems: [
      {
        id: "book-python-auto",
        category: "技術書・楽天ブックス",
        title: "Python 実務自動化・スクリプト設計の定番入門書",
        reason: "AIエージェントが生成したPythonコードを読み解き、安全にテスト・運用するための基礎体力を固める定番ジャンル。",
        priceHint: "目安 ¥2,400〜¥3,500",
        searchStore: "books",
        searchQuery: "Python 自動化 実務",
        directUrl: "https://a.r10.to/h8aFxM",
      },
      {
        id: "book-security-design",
        category: "技術書・楽天ブックス",
        title: "Webセキュリティ・個人情報保護 設計ガイド書籍",
        reason: "PII流出防止・権限境界設計・認証の基本を体系的に確認でき、AI自動化時代のレビュー力が上がります。",
        priceHint: "目安 ¥2,600〜¥3,800",
        searchStore: "books",
        searchQuery: "Webセキュリティ 設計 入門",
        directUrl: "https://a.r10.to/hgUZDM",
      },
      {
        id: "gear-monitor-light",
        category: "デスク環境・楽天市場",
        title: "モニター掛け式 LED デスクライト（画面反射レス）",
        reason: "長時間のドキュメント確認・AI出力レビュー時の眼精疲労を軽減し、机上のスペースを取らない定番ツール。",
        priceHint: "目安 ¥3,500〜¥7,000",
        searchStore: "ichiba",
        searchQuery: "モニターライト 掛け式 LED",
        directUrl: "https://a.r10.to/hPjZGv",
      },
      {
        id: "gear-laptop-stand",
        category: "デスク環境・楽天市場",
        title: "折りたたみアルミ製 ノートPCスタンド（角度調整）",
        reason: "目線を上げて姿勢負荷を抑えつつ排熱も改善。外出先や自宅でのAIワークフロー作業に相性抜群。",
        priceHint: "目安 ¥2,000〜¥4,000",
        searchStore: "ichiba",
        searchQuery: "ノートPCスタンド アルミ 折りたたみ",
        directUrl: "https://a.r10.to/hPC5Mb",
      },
    ],
  };

  function buildTargetSearchUrl(item) {
    const q = encodeURIComponent(item.searchQuery || item.title);
    if (item.searchStore === "books") {
      return `https://books.rakuten.co.jp/search?sitem=${q}`;
    }
    return `https://search.rakuten.co.jp/search/mall/${q}/`;
  }

  function buildRakutenLink(item, config) {
    const cfg = config || ZEROSTART_CONFIG;
    if (item.directUrl && /^https:\/\/(hb\.afl\.rakuten\.co\.jp|a\.r10\.to)\//.test(item.directUrl)) {
      return item.directUrl;
    }
    const targetUrl = buildTargetSearchUrl(item);
    const aid = (cfg.rakutenAffiliateId || "").trim();
    if (aid) {
      return `https://hb.afl.rakuten.co.jp/hgc/${encodeURIComponent(aid)}/?pc=${encodeURIComponent(targetUrl)}&link_type=hybrid_url`;
    }
    return targetUrl;
  }

  function buildZennBookUrl(config) {
    const cfg = config || ZEROSTART_CONFIG;
    const u = (cfg.zennUsername || "").trim().replace(/^@/, "");
    if (u) {
      return `https://zenn.dev/${encodeURIComponent(u)}/books/${encodeURIComponent(cfg.zennBook.slug)}`;
    }
    return "https://zenn.dev/";
  }

  function buildZennArticleUrl(slug, config) {
    const cfg = config || ZEROSTART_CONFIG;
    const u = (cfg.zennUsername || "").trim().replace(/^@/, "");
    if (u) {
      return `https://zenn.dev/${encodeURIComponent(u)}/articles/${encodeURIComponent(slug)}`;
    }
    return "https://zenn.dev/";
  }

  return {
    ZEROSTART_CONFIG,
    buildTargetSearchUrl,
    buildRakutenLink,
    buildZennBookUrl,
    buildZennArticleUrl,
  };
});
