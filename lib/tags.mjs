// 標籤判斷：依 data/taxonomy.json 的規則，把每個技能自動歸到「主題、成品、時機、特色」標籤。
// 網站（index.html）與檢查腳本（scripts/validate.mjs）共用這一份，結果才會一致。

export const norm = t => String(t ?? "").normalize("NFKC").toLowerCase();

// 技能名稱與觸發詞最能代表技能在做什麼，所以分數較高；用途、產出只給有指定的標籤組使用。
const WEIGHT = { zh: 6, triggers: 2, functions: 2, scenarios: 1, purpose: 1, when: 1, effect: 1 };
const fieldText = (s, f) => norm([].concat(s[f] ?? "").join("\n"));

// 回傳 [{id, score}]，分數高的在前；同分依規則檔的順序。
export function autoTags(skill, facet) {
  const texts = facet.fields.map(f => [WEIGHT[f] || 1, fieldText(skill, f)]);
  return facet.values
    .map((v, order) => {
      let score = 0;
      for (const [w, text] of texts) for (const k of v.kw || []) if (text.includes(norm(k))) score += w;
      return { id: v.id, score, order };
    })
    .filter(x => x.score >= (facet.min || 1))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

// 優先順序：使用者在網站指定 > 規則檔 overrides > 自動判斷。第一個標籤是「主要標籤」，分區時用它。
export function tagsFor(skill, taxonomy, userTags) {
  const out = {};
  for (const f of taxonomy.facets) {
    const known = new Set(f.values.map(v => v.id));
    const fixed = userTags?.[skill.id]?.[f.key] ?? taxonomy.overrides?.[skill.id]?.[f.key];
    out[f.key] = fixed ? fixed.filter(id => known.has(id)) : autoTags(skill, f).map(x => x.id);
  }
  return out;
}

// 使用者在網站改過的標籤組蓋過官方；官方之後新增的標籤會自動補在後面，不會漏掉。
export function mergeTaxonomy(official, userTaxo) {
  return {
    ...official,
    facets: official.facets.map(f => {
      const mine = userTaxo?.[f.key];
      if (!mine) return f;
      const have = new Set([...mine.values.map(v => v.id), ...(mine.seen || [])]);
      return { ...f, values: [...mine.values, ...f.values.filter(v => !have.has(v.id))] };
    })
  };
}
