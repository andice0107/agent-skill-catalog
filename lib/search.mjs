// 搜尋：同義詞、不用打空格也能拆詞、依相關程度排序、可用「-詞」排除。
import { norm } from "./tags.mjs";

const FILLER = ["我想要", "我要", "我想", "幫我", "請", "一份", "一個", "怎麼", "如何", "可以", "有沒有", "技能", "的", "做", "出", "用", "教"];
const CJK = /[\u3400-\u9fff]/;

// tagNames：每個技能目前的標籤顯示名稱；extra：分類、agent 名稱等次要文字
export function indexSkill(s, tagNames, extra) {
  const j = a => norm([].concat(a ?? "").join("\n"));
  return [
    [10, j(s.zh)], [7, j(s.triggers)], [5, j(tagNames)], [4, j([...(s.functions || []), ...(s.scenarios || [])])],
    [3, j([s.id, s.en])], [3, j(s.purpose)], [2, j([s.when, s.effect])], [1, j([s.audience, s.category, ...extra])]
  ];
}

export function makeSearch(taxonomy) {
  const syn = new Map();
  for (const g of taxonomy.synonyms || []) {
    const words = g.map(norm);
    for (const w of words) syn.set(w, [...new Set([...(syn.get(w) || [w]), ...words])]);
  }
  const vocab = new Set(syn.keys());
  for (const f of taxonomy.facets) for (const v of f.values) for (const k of [v.name, ...(v.kw || [])]) {
    const n = norm(k); if (n.length >= 2 && !n.includes(" ")) vocab.add(n);
  }
  const maxLen = Math.max(2, ...[...vocab].map(w => w.length));

  // 把連在一起的中文拆成認得的詞，剩下的字另外收集
  function segment(t) {
    const known = [], rest = []; let buf = "";
    const flush = () => {
      for (const w of FILLER) buf = buf.split(w).join("");
      if (buf.length >= 2 || (buf && !CJK.test(buf))) rest.push(buf);
      buf = "";
    };
    for (let i = 0; i < t.length;) {
      let hit = "";
      for (let n = Math.min(maxLen, t.length - i); n >= 2; n--) if (vocab.has(t.substr(i, n))) { hit = t.substr(i, n); break; }
      if (hit) { flush(); known.push(hit); i += hit.length; } else buf += t[i++];
    }
    flush();
    return { known: [...new Set(known)], rest };
  }

  const hit = (text, w) => CJK.test(w) || !/^[a-z0-9]/.test(w) ? text.includes(w)
    : new RegExp("(^|[^a-z0-9])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(text);
  // 英文只打中一半的字（word 對到 wordwall）扣分，完整的字排前面
  const cut = (text, w) => /^[a-z0-9]+$/.test(w) && !new RegExp("(^|[^a-z0-9])" + w + "($|[^a-z0-9])").test(text);
  // 原詞算滿分，同義詞算六成
  function score(index, word) {
    let total = 0;
    for (const w of syn.get(word) || [word]) for (const [weight, text] of index) if (hit(text, w)) total += weight * (w === word ? 1 : .6) * (cut(text, w) ? .4 : 1);
    return total;
  }

  // 回傳 {items:[{skill,score}], words, ignored, partial}
  return function search(skills, query) {
    const need = [], not = [], ignored = []; const literal = [];
    for (const raw of norm(query).split(/[\s、,;]+/).filter(Boolean)) {
      if (raw.length > 1 && raw[0] === "-") { not.push(raw.slice(1)); continue; }
      if (raw === "-") continue;
      literal.push(raw);
      const { known, rest } = segment(raw);
      if (known.length) {
        need.push(...known);
        for (const r of rest) (skills.some(s => known.every(k => score(s._idx, k)) && score(s._idx, r)) ? need : ignored).push(r);
      } else if (rest.length) need.push(...rest); else need.push(raw);
    }
    const words = [...new Set(need)];
    const pool = skills.filter(s => !not.some(w => s._idx.some(([, t]) => hit(t, w))));
    if (!words.length) return { items: pool.map(skill => ({ skill, score: 0 })), words, ignored, partial: false };
    const rated = pool.map(skill => {
      const each = words.map(w => score(skill._idx, w));
      let bonus = 0;
      for (const l of literal) for (const [weight, text] of skill._idx) if (hit(text, l) && !cut(text, l)) bonus += weight * 2;
      return { skill, hits: each.filter(Boolean).length, score: each.reduce((a, b) => a + b, 0) + bonus };
    });
    const order = (a, b) => b.hits - a.hits || b.score - a.score;
    const full = rated.filter(r => r.hits === words.length || (r.score > 0 && literal.every(l => r.skill._idx.some(([, t]) => hit(t, l))))).sort(order);
    if (full.length) return { items: full, words, ignored, partial: false };
    return { items: rated.filter(r => r.hits).sort(order), words, ignored, partial: true };
  };
}
