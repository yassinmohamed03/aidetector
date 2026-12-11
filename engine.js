/* طبيعي — local engine: text features, honest scoring, code read, local rewrite, word diff */
(function (global) {
  'use strict';

  const AR_CLICHE = [
    'من المهم أن نلاحظ','من الجدير بالذكر','في الختام','علاوة على ذلك','بالإضافة إلى ذلك',
    'في عالم اليوم','لا يمكن إنكار','تجدر الإشارة','تلعب دوراً','يسلط الضوء على',
    'من ناحية أخرى','بناءً على ذلك','وفي هذا السياق','أخيراً وليس آخراً','في النهاية',
    'من المهم ملاحظة','يُعد من','يمثل خطوة','في ظل التطورات','لا يقتصر الأمر على'
  ];
  const EN_CLICHE = [
    "it is important to note","it's worth noting","it is worth noting","in conclusion","moreover",
    "furthermore","delve into","tapestry","in today's world","plays a crucial role","a testament to",
    "underscore","pivotal","seamless","robust","leverage","unlock the","in summary","overall,",
    "navigating the","landscape of","at the end of the day","when it comes to"
  ];
  const AR_PERSONAL = ['مش','ده','دي','كده','عشان','يعني','خالص','بقى','مفيش','حاجة','أوي','كمان','على فكرة','بصراحة','شوية'];
  const EN_PERSONAL = /\b(?:i|i'm|i've|don't|can't|didn't|won't|isn't|it's|that's|you're|we're|honestly|anyway|kind of|pretty much|actually)\b/gi;

  const STOP = { ar: ['في','من','على','إلى','عن','أن','إن','التي','الذي','هذا','هذه','كان','كانت','ما','لا','هو','هي','مع','قد','كل','بعد','قبل','بين','حتى','أو','ثم','لكن','كما','عند','هناك'], en: ['the','a','an','and','or','of','to','in','is','are','was','were','it','that','this','for','on','with','as','at','by','be','from','but','not','have','has','had','they','you','we','i'] };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
  const cv = a => { const m = mean(a); return m ? sd(a) / m : 0; };

  function detectLang(text) {
    const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const lat = (text.match(/[A-Za-z]/g) || []).length;
    return ar >= lat ? 'ar' : 'en';
  }
  function sentences(text) {
    return (text.replace(/\s+/g, ' ').match(/[^.!?؟\n]+[.!?؟]*/g) || [])
      .map(s => s.trim()).filter(s => s.split(/\s+/).length > 1);
  }
  function words(text) { return (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu) || []); }
  function paragraphs(text) { return text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean); }

  function mattr(tokens, w) {
    if (tokens.length < w) { return tokens.length ? new Set(tokens.map(t => t.toLowerCase())).size / tokens.length : 0; }
    const vals = [];
    for (let i = 0; i + w <= tokens.length; i += Math.max(1, Math.floor(w / 2))) {
      const seg = tokens.slice(i, i + w).map(t => t.toLowerCase());
      vals.push(new Set(seg).size / w);
    }
    return mean(vals);
  }
  function countPhrases(low, list) { let n = 0; for (const p of list) { let i = 0; while ((i = low.indexOf(p, i)) !== -1) { n++; i += p.length; } } return n; }

  /* ─────────── text analysis ─────────── */
  function analyzeText(raw, langHint) {
    const text = (raw || '').trim();
    const lang = langHint || detectLang(text);
    const ws = words(text), ss = sentences(text), ps = paragraphs(text);
    const low = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const nW = ws.length;

    const lens = ss.map(s => s.split(/\s+/).length);
    const sentenceCV = cv(lens);
    const variety = mattr(ws, 40);
    const cliches = countPhrases(low, lang === 'ar' ? AR_CLICHE : EN_CLICHE);
    const clichePer100 = nW ? cliches / nW * 100 : 0;
    const punct = new Set((text.match(/[,;:!?؟()[\]"'«»—–…\-]/g) || []));
    const paraCV = ps.length > 1 ? cv(ps.map(p => p.split(/\s+/).length)) : 0;
    const starts = ss.map(s => (s.split(/\s+/)[0] || '').toLowerCase());
    const startDiv = starts.length ? new Set(starts).size / starts.length : 0;
    const personal = lang === 'ar'
      ? countPhrases(low, AR_PERSONAL)
      : (text.match(EN_PERSONAL) || []).length;
    const personalPer100 = nW ? personal / nW * 100 : 0;

    const s = {
      burstiness: clamp((0.42 - sentenceCV) / 0.30, -1, 1),
      variety: clamp((0.74 - variety) / 0.10, -1, 1),
      cliche: clamp(clichePer100 / 1.1, -1, 1),
      punctuation: clamp((2.6 - punct.size) / 1.8, -1, 1),
      paragraphs: ps.length > 1 ? clamp((0.34 - paraCV) / 0.28, -1, 1) : 0,
      starts: clamp((0.55 - startDiv) / 0.32, -1, 1),
      personal: clamp((0.9 - personalPer100) / 0.9, -1, 1)
    };
    const W = { burstiness: .26, variety: .15, cliche: .18, punctuation: .09, paragraphs: .09, starts: .11, personal: .12 };
    let z = 0, absSum = 0;
    for (const k in W) { z += W[k] * s[k]; absSum += W[k] * Math.abs(s[k]); }
    const score = Math.round(clamp(50 + 46 * z, 2, 98));

    const lenBase = clamp((nW - 60) / 240, 0, 1);
    const agreement = absSum ? clamp(Math.abs(z) / absSum, 0, 1) : 0;
    const confidence = clamp(0.5 * lenBase + 0.5 * agreement, 0, 1);

    const display = {
      burstiness: sentenceCV.toFixed(2),
      variety: Math.round(variety * 100) + '%',
      cliche: String(cliches),
      punctuation: String(punct.size),
      paragraphs: ps.length > 1 ? paraCV.toFixed(2) : '—',
      starts: Math.round(startDiv * 100) + '%',
      personal: personalPer100.toFixed(1)
    };
    const order = ['burstiness', 'cliche', 'variety', 'starts', 'personal', 'punctuation', 'paragraphs'];
    const signals = order
      .map(id => ({ id, strength: s[id], display: display[id] }))
      .filter(x => Math.abs(x.strength) > 0.12)
      .sort((a, b) => Math.abs(b.strength) - Math.abs(a.strength))
      .slice(0, 4);

    return {
      lang, words: nW, sentences: ss.length, paragraphs: ps.length,
      score, confidence, band: confidence >= 0.66 ? 'high' : confidence >= 0.4 ? 'mid' : 'low',
      verdict: score >= 78 ? 'ai' : score >= 58 ? 'leanAI' : score >= 42 ? 'unclear' : 'human',
      signals, source: 'local'
    };
  }

  /* ─────────── code read (no percentage, by design) ─────────── */
  function analyzeCode(code) {
    const src = (code || '').replace(/\t/g, '  ');
    const lines = src.split('\n');
    const codeLines = lines.filter(l => l.trim());
    const commentLines = lines.filter(l => /^\s*(\/\/|#|\/\*|\*|<!--)/.test(l));
    const n = codeLines.length || 1;
    const commentDensity = commentLines.length / n;
    const lineLens = codeLines.map(l => l.length);
    const lineCV = cv(lineLens);
    const aiComments = (src.match(/\/\/\s*(step\s*\d|initialize|set\s+up|define|create\s+a|loop\s+through|handle\s+the|check\s+if|return\s+the)/gi) || []).length;
    const docBlocks = (src.match(/\/\*\*[\s\S]*?\*\//g) || []).length;
    const functions = (src.match(/\b(function|def |=>|public |private |void |class )/g) || []).length || 1;
    const debug = (src.match(/\b(console\.log|print\(|var_dump|debugger)/g) || []).length;
    const camel = (src.match(/\b[a-z]+[A-Z][A-Za-z0-9]*\b/g) || []).length;
    const snake = (src.match(/\b[a-z]+_[a-z0-9_]+\b/g) || []).length;
    const naming = camel + snake ? Math.max(camel, snake) / (camel + snake) : 0.5;

    let aiPoints = 0, humanPoints = 0;
    if (commentDensity > 0.28) aiPoints += 2; else if (commentDensity < 0.08) humanPoints += 1;
    if (aiComments >= 2) aiPoints += 2;
    if (docBlocks / functions > 0.8 && docBlocks >= 2) aiPoints += 1;
    if (lineCV < 0.45) aiPoints += 1; else humanPoints += 1;
    if (debug >= 2) humanPoints += 2; else if (debug === 0) aiPoints += 1;
    if (naming > 0.9) aiPoints += 1; else humanPoints += 1;

    const verdict = aiPoints - humanPoints >= 3 ? 'aiish' : humanPoints - aiPoints >= 2 ? 'humanish' : 'mixed';
    const notes = [
      { id: 'comments', value: Math.round(commentDensity * 100) + '%' },
      { id: 'aiComments', value: String(aiComments) },
      { id: 'rhythm', value: lineCV.toFixed(2) },
      { id: 'naming', value: Math.round(naming * 100) + '%' },
      { id: 'debug', value: String(debug) },
      { id: 'lines', value: String(codeLines.length) }
    ];
    return { verdict, notes, lines: codeLines.length, source: 'local' };
  }

  /* ─────────── local rewrite ─────────── */
  const AR_SWAP = [
    [/من المهم أن نلاحظ أن\s*/g, 'لاحظ إن '],
    [/من المهم ملاحظة أن\s*/g, 'لاحظ إن '],
    [/من الجدير بالذكر أن\s*/g, ''],
    [/تجدر الإشارة إلى أن\s*/g, ''],
    [/في الختام،?\s*/g, 'في الآخر، '],
    [/علاوة على ذلك،?\s*/g, 'وكمان '],
    [/بالإضافة إلى ذلك،?\s*/g, 'وكمان '],
    [/في عالم اليوم،?\s*/g, 'دلوقتي '],
    [/لا يمكن إنكار أن\s*/g, ''],
    [/من ناحية أخرى،?\s*/g, 'وفي نفس الوقت '],
    [/بناءً على ذلك،?\s*/g, 'وعلى كده '],
    [/وفي هذا السياق،?\s*/g, 'وهنا '],
    [/أخيراً وليس آخراً،?\s*/g, 'وأخيراً '],
    [/تلعب دوراً (مهم|كبير|حيوياً) في/g, 'بتأثر في'],
    [/يسلط الضوء على/g, 'بيوضح'],
    [/جداً جداً/g, 'جداً'],
    [/—/g, '، ']
  ];
  const EN_SWAP = [
    [/\bit is important to note that\s*/gi, 'note that '],
    [/\bit'?s worth noting that\s*/gi, 'note that '],
    [/\bit is worth noting that\s*/gi, 'note that '],
    [/\bin conclusion,?\s*/gi, 'so, '],
    [/\bmoreover,?\s*/gi, 'also, '],
    [/\bfurthermore,?\s*/gi, 'also, '],
    [/\bdelve into\b/gi, 'dig into'],
    [/\bin today'?s world,?\s*/gi, 'right now, '],
    [/\bplays? a crucial role\b/gi, 'matters'],
    [/\ba testament to\b/gi, 'a sign of'],
    [/\butilize\b/gi, 'use'],
    [/\bleverage\b/gi, 'use'],
    [/\bseamless(ly)?\b/gi, 'smooth'],
    [/\brobust\b/gi, 'solid'],
    [/\bpivotal\b/gi, 'key'],
    [/\bunderscores?\b/gi, 'shows'],
    [/\bin summary,?\s*/gi, 'to sum up, '],
    [/\bat the end of the day,?\s*/gi, 'in the end, '],
    [/\bvery very\b/gi, 'very'],
    [/\s—\s/g, ', ']
  ];

  function splitLong(sentence, lang) {
    const w = sentence.split(/\s+/);
    if (w.length < 30) return sentence;
    const parts = sentence.split(lang === 'ar' ? /\s*،\s*/ : /\s*,\s*/);
    if (parts.length < 2) return sentence;
    const mid = Math.floor(parts.length / 2);
    const head = parts.slice(0, mid).join(lang === 'ar' ? '، ' : ', ');
    let tail = parts.slice(mid).join(lang === 'ar' ? '، ' : ', ');
    tail = tail.replace(/^(و|and)\s+/i, '');
    const start = lang === 'ar' ? tail : tail.charAt(0).toUpperCase() + tail.slice(1);
    return head + (lang === 'ar' ? '. ' : '. ') + start;
  }

  function humanizeLocal(raw, tone, langHint) {
    let text = (raw || '').trim();
    const lang = langHint || detectLang(text);
    let changes = 0;
    const swaps = lang === 'ar' ? AR_SWAP : EN_SWAP;
    for (const [re, to] of swaps) {
      const before = text;
      text = text.replace(re, to);
      if (text !== before) changes += (before.match(re) || []).length || 1;
    }
    const ss = sentences(text);
    let out = text;
    if (ss.length) {
      for (const s of ss) {
        const fixed = splitLong(s, lang);
        if (fixed !== s) { out = out.replace(s, fixed); changes++; }
      }
    }
    if (tone === 'short') {
      const parts = out.split(/(?<=[.!?؟])\s+/);
      if (parts.length > 4) { out = parts.slice(0, Math.max(3, Math.round(parts.length * 0.75))).join(' '); changes++; }
    }
    if (tone === 'academic' && lang === 'en') {
      const before = out; out = out.replace(/\b(don't|can't|won't|isn't|aren't|it's|that's)\b/gi, m => ({ "don't": 'do not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "it's": 'it is', "that's": 'that is' }[m.toLowerCase()] || m));
      if (before !== out) changes++;
    }
    if (tone === 'simple' || tone === 'friendly') {
      const before = out; out = out.replace(lang === 'ar' ? /\s*،\s*(و?كذلك|إذن)\s*/g : /\s*,\s*(therefore|thus)\s*/gi, lang === 'ar' ? '، ' : ', ');
      if (before !== out) changes++;
    }
    out = out.replace(/\s{2,}/g, ' ').replace(/\s+([،.!?؟])/g, '$1').trim();
    return { text: out, changes, lang };
  }

  /* ─────────── word diff ─────────── */
  function diffWords(a, b) {
    const A = (a || '').split(/(\s+)/).filter(x => x !== '');
    const B = (b || '').split(/(\s+)/).filter(x => x !== '');
    const cap = 1400;
    if (A.length > cap || B.length > cap) {
      return [{ t: 'del', v: a }, { t: 'ins', v: b }];
    }
    const n = A.length, m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out = []; let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { out.push({ t: '=', v: A[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ t: 'del', v: A[i] }); i++; }
      else { out.push({ t: 'ins', v: B[j] }); j++; }
    }
    while (i < n) { out.push({ t: 'del', v: A[i++] }); }
    while (j < m) { out.push({ t: 'ins', v: B[j++] }); }
    return out;
  }

  global.Engine = { analyzeText, analyzeCode, humanizeLocal, diffWords, detectLang, words };
})(window);
