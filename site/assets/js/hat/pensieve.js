// Pensieve · 冥想盆：构建时知识索引的加载、本地检索与意图应答（纯前端，零外部依赖）

let store = null;
let pending = null;

const TYPE_LABEL = { Project: '项目', Journal: '日志', Page: '页面' };

// 口语化填充词：检索前剔除，避免“有哪些 / 怎么 / 文章”等噪声干扰匹配（长词优先）
const FILLERS = [
  '能不能帮我', '有没有关于', '有没有', '有哪些', '是什么', '怎么样', '为什么', '能不能', '可不可以',
  '请问', '帮我', '帮忙', '看看', '找找', '找一下', '搜一下', '查一下', '一下', '关于', '介绍', '讲讲', '说说',
  '推荐', '相关的', '相关', '文章', '日志', '日记', '笔记', '随笔', '项目', '作品', '内容', '东西',
  '哪些', '哪个', '哪篇', '什么', '怎么', '如何', '怎样', '这个', '那个', '一些', '几篇', '一篇',
  '用到', '用了', '使用', '所有', '全部', '列出', '可以', '里面', '的', '了', '吗', '呢', '吧', '啊',
  '呀', '我', '你', '篇', '个', '和', '与', '及', '是', '有', '在', '想', '要'
].sort((a, b) => b.length - a.length);

const CJK = /[\u3400-\u9fff]/;

function norm(s) {
  return String(s == null ? '' : s).toLowerCase();
}

function prepare(raw) {
  const data = raw || {};
  const docs = Array.isArray(data.docs) ? data.docs : [];
  docs.forEach((d) => {
    d.tags = d.tags || [];
    d.headings = d.headings || [];
    d.related = d.related || [];
    d.hatLines = d.hatLines || [];
    d.summary = d.summary || '';
    d.text = d.text || '';
    d._title = norm(d.title);
    d._tags = norm(d.tags.join(' | '));
    d._heads = norm(d.headings.join(' | '));
    d._summary = norm(d.summary);
    d._text = norm(d.text);
    d._all = [d._title, d._tags, d._heads, d._summary, d._text].join(' ');
    d._ts = d.date ? Date.parse(d.date) : 0;
  });
  return { site: data.site || {}, docs, links: Array.isArray(data.links) ? data.links : [] };
}

export function loadPensieve(url) {
  if (store) return Promise.resolve(store);
  if (pending) return pending;
  if (!url) {
    store = prepare(null);
    return Promise.resolve(store);
  }
  pending = fetch(url, { credentials: 'same-origin' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      store = prepare(data);
      return store;
    })
    .catch(() => {
      store = prepare(null);
      return store;
    });
  return pending;
}

export function getPensieve() {
  return store;
}

export function findDocByUrl(url) {
  if (!store || !url) return null;
  let p = String(url);
  try {
    p = new URL(p, window.location.origin).pathname;
  } catch (e) {}
  if (!p.endsWith('/')) p += '/';
  return store.docs.find((d) => d.url === p) || null;
}

export function typeLabel(type) {
  return TYPE_LABEL[type] || '档案';
}

export function shortTitle(title) {
  const t = String(title || '');
  const abbr = t.match(/[（(]([A-Za-z0-9 .&-]{2,16})[）)]/);
  if (abbr) return abbr[1].trim();
  return t.length > 18 ? t.slice(0, 17) + '…' : t;
}

export function firstClause(text, max) {
  const limit = max || 42;
  const s = String(text || '').trim();
  if (!s) return '';
  const cut = s.split(/[，。；！？,;!?]/)[0] || s;
  return cut.length > limit ? cut.slice(0, limit - 1) + '…' : cut;
}

export function relativeDate(dateStr) {
  if (!dateStr) return '';
  const ts = Date.parse(dateStr);
  if (!ts) return dateStr;
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return days + ' 天前';
  if (days < 30) return Math.floor(days / 7) + ' 周前';
  if (days < 365) return Math.floor(days / 30) + ' 个月前';
  return dateStr.replace(/-/g, '.');
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function detectType(q) {
  if (/(项目|作品|project)/.test(q)) return 'Project';
  if (/(日志|日记|文章|笔记|随笔|记录|journal|博客)/.test(q)) return 'Journal';
  return '';
}

export function analyzeQuery(raw) {
  let q = norm(raw).replace(/[，。！？、；：“”‘’（）()《》【】[\]{}<>!?,.;:'"`~@#$%^&*=|\\/]/g, ' ');
  FILLERS.forEach((f) => {
    q = q.split(f).join(' ');
  });

  const terms = [];
  const phrases = [];
  const singles = [];

  q.split(/\s+/).forEach((seg) => {
    if (!seg) return;
    const runs = seg.match(/[\u3400-\u9fff]+|[a-z0-9][a-z0-9.+#_-]*/g) || [];
    runs.forEach((run) => {
      if (CJK.test(run)) {
        if (run.length === 1) {
          singles.push(run);
        } else if (run.length === 2) {
          terms.push(run);
        } else {
          phrases.push(run);
          for (let i = 0; i < run.length - 1; i += 1) terms.push(run.slice(i, i + 2));
        }
      } else if (run.length >= 2 || /\d/.test(run)) {
        terms.push(run.replace(/[.]+$/, ''));
      }
    });
  });

  const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
  const t = uniq(terms);
  return { terms: t.length ? t : uniq(singles), phrases: uniq(phrases) };
}

function scoreDocs(docs, analysis, typeFilter) {
  const N = docs.length || 1;
  const df = {};
  analysis.terms.forEach((t) => {
    df[t] = docs.reduce((n, d) => n + (d._all.includes(t) ? 1 : 0), 0);
  });

  const scored = [];
  docs.forEach((d) => {
    if (typeFilter && d.type !== typeFilter) return;
    let s = 0;
    let matched = 0;
    analysis.terms.forEach((t) => {
      if (!df[t]) return;
      const idf = Math.log(1 + N / df[t]);
      let f = 0;
      if (d._title.includes(t)) f += 6;
      if (d._tags.includes(t)) f += 5;
      if (d._heads.includes(t)) f += 3;
      if (d._summary.includes(t)) f += 2.5;
      if (d._text.includes(t)) f += 1;
      if (f > 0) {
        matched += 1;
        s += idf * f;
      }
    });
    analysis.phrases.forEach((p) => {
      if (d._title.includes(p)) s += 10;
      else if (d._heads.includes(p) || d._tags.includes(p)) s += 6;
      else if (d._summary.includes(p)) s += 5;
      else if (d._text.includes(p)) s += 3;
    });
    if (!s) return;
    const cov = analysis.terms.length ? matched / analysis.terms.length : 1;
    s *= 0.4 + cov;
    if (d.type === 'Page') s *= 0.7;
    scored.push({ doc: d, score: s, cov });
  });

  scored.sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  const top = scored[0].score;
  return scored.filter((r) => r.score >= top * 0.28 && (r.cov >= 0.3 || r.score >= top * 0.8));
}

function explain(doc, analysis, docs) {
  const allDocs = docs || (store && store.docs) || [];
  const freq = (k) => allDocs.reduce((n, d) => n + (d._all.includes(k) ? 1 : 0), 0) || 1;
  const keys = analysis.phrases.concat(analysis.terms).sort((a, b) => {
    const fa = freq(a);
    const fb = freq(b);
    if (fa !== fb) return fa - fb;
    return b.length - a.length;
  });
  const tag = doc.tags.find((t) => keys.some((k) => norm(t).includes(k)));
  const head = doc.headings.find((h) => keys.some((k) => norm(h).includes(k)));
  const parts = [];
  if (tag) parts.push('标签 ' + tag);
  if (head) parts.push('章节「' + head + '」');
  if (!parts.length && keys.some((k) => doc._title.includes(k))) parts.push('标题命中');
  if (!parts.length) parts.push('正文提及');

  const src = doc.text || doc.summary;
  const low = norm(src);
  let pos = -1;
  let hit = '';
  for (let i = 0; i < keys.length; i += 1) {
    pos = low.indexOf(keys[i]);
    if (pos >= 0) {
      hit = keys[i];
      break;
    }
  }
  let snippet;
  if (pos < 0) {
    snippet = firstClause(doc.summary, 72);
  } else {
    const start = Math.max(0, pos - 22);
    const end = Math.min(src.length, pos + 50);
    snippet = (start > 0 ? '…' : '') + src.slice(start, end) + (end < src.length ? '…' : '');
  }
  return { reason: parts.join(' · '), snippet, hit };
}

function toCard(doc, extra) {
  const info = extra || {};
  return {
    type: doc.type,
    title: doc.title,
    url: doc.url,
    date: doc.date ? doc.date.replace(/-/g, '.') : '',
    snippet: info.snippet != null ? info.snippet : firstClause(doc.summary, 72),
    reason: info.reason || '',
    hit: info.hit || ''
  };
}

function byDate(docs) {
  return docs.slice().sort((a, b) => b._ts - a._ts);
}

function defaultChips(path, pv) {
  const chips = ['最近写了什么', '有哪些项目', 'ROMS 怎么防止 AI 瞎编数字', 'Kdoom 最近在忙什么', '随机来一篇', '怎么联系 Kdoom'];
  const current = pv && pv.docs.find((d) => d.url === path);
  if (current && current.type !== 'Page') chips.unshift('这一页讲了什么');
  return chips.slice(0, 6);
}

function topTags(pv, n) {
  const count = {};
  pv.docs.forEach((d) => d.tags.forEach((t) => {
    count[t] = (count[t] || 0) + 1;
  }));
  return Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, n || 6);
}

export function suggestChips(path) {
  return defaultChips(path, store);
}

/**
 * 根据问题生成分院帽的应答。
 * 返回 { text, cards: [], chips: [], links: [], intent }
 */
export function answer(raw, ctx) {
  const pv = store || prepare(null);
  const path = (ctx && ctx.path) || '/';
  const q = norm(raw).trim();
  const docs = pv.docs;
  const projects = docs.filter((d) => d.type === 'Project');
  const journals = docs.filter((d) => d.type === 'Journal');
  const current = docs.find((d) => d.url === path);
  const typeFilter = detectType(q);
  const out = { text: '', cards: [], chips: [], links: [], intent: 'search' };

  if (!q) {
    out.intent = 'empty';
    out.text = '你得先说点什么，我才能往冥想盆里捞呀。';
    out.chips = defaultChips(path, pv);
    return out;
  }

  if (/^(你好|您好|hi|hello|hey|嗨|哈喽|在吗|早上好|晚上好|下午好)/.test(q)) {
    out.intent = 'greet';
    out.text = pick([
      '你好，小巫师！我是分院帽，Kdoom 的档案管理员。想找项目、日志还是技术关键词？',
      '哈喽～分院帽在此。把问题丢进冥想盆，我帮你捞出最相关的档案。'
    ]);
    out.chips = defaultChips(path, pv);
    return out;
  }

  if (/(你是谁|你叫什么|你是什么|介绍.*你自己|分院帽是|你能干嘛)/.test(q)) {
    out.intent = 'self';
    out.text = '我是分院帽——在霍格沃茨给新生分了一千年的院，现在改行给 Kdoom 的档案分类。我会翻遍「冥想盆」（全站知识索引）来回答你，而且只引用真实存在的档案，绝不瞎编。';
    out.chips = ['你能做什么', '有哪些项目', '随机来一篇'];
    return out;
  }

  if (/(帮助|help|能做什么|会什么|怎么用|功能|指令)/.test(q)) {
    out.intent = 'help';
    out.text = '我能做这些：① 按关键词检索项目和日志（如「Java」「DDD」「趋势拟合」）；② 列出最近更新或全部项目；③ 讲讲当前这一页；④ 随机推荐一篇；⑤ 告诉你 Kdoom 的近况和联系方式。选中页面上的文字，我也会主动帮你搜。';
    out.chips = defaultChips(path, pv);
    return out;
  }

  if (/(联系|邮箱|邮件|email|mail|github|csdn|博客园|外链|链接|主页)/.test(q)) {
    out.intent = 'contact';
    out.links = pv.links.map((l) => ({ label: l.label, url: l.url, note: l.note }));
    out.text = out.links.length
      ? '想联系 Kdoom 的话，这几只猫头鹰随时待命：'
      : '暂时没有登记外部联系方式，可以去 Links 页看看。';
    const linksPage = docs.find((d) => d.url === '/links/');
    if (linksPage) out.cards.push(toCard(linksPage));
    return out;
  }

  if (/(在忙|在做什么|近况|最近在干|现在在|now|状态)/.test(q)) {
    out.intent = 'now';
    out.text = pv.site.now
      ? 'Kdoom 最近的主线是：' + pv.site.now + (pv.site.nowUpdated ? '（更新于 ' + pv.site.nowUpdated + '）' : '') + '。'
      : 'Kdoom 的近况写在 About 页的 Now 区块里。';
    const about = docs.find((d) => d.url === '/about/');
    if (about) out.cards.push(toCard(about));
    const latest = byDate(journals)[0];
    if (latest) out.cards.push(toCard(latest, { reason: '最近一篇日志' }));
    return out;
  }

  if (/(kdoom|作者|站长|博主|主人|你的老板).*(是谁|介绍|关于|做什么|干什么)|^(关于|about)\s*(kdoom)?$|^kdoom$|你的主人/.test(q)) {
    out.intent = 'about';
    const about = docs.find((d) => d.url === '/about/');
    out.text = about ? '关于 Kdoom：' + firstClause(about.text || about.summary, 80) + '。更多在 About 页。' : '可以去 About 页认识一下 Kdoom。';
    if (about) out.cards.push(toCard(about));
    out.chips = ['Kdoom 最近在忙什么', '有哪些项目', '怎么联系 Kdoom'];
    return out;
  }

  if (/(本页地图|站内地图|活点地图|目录|章节|toc|map)/.test(q)) {
    out.intent = 'map';
    out.text = '我庄严宣誓我不怀好意——活点地图已展开，点击任意章节或栏目即可传送。';
    return out;
  }

  if (/(随机|随便|手气|roam|惊喜|抽一篇|来一篇|再来|换一篇|再推荐)/.test(q)) {
    out.intent = 'random';
    const pool = docs.filter((d) => d.type !== 'Page' && d.url !== path && (!typeFilter || d.type === typeFilter));
    if (pool.length) {
      const d = pick(pool);
      out.text = pick(['闭上眼……伸手一捞……就是它了：', '缘分把这份档案推到了我面前：', '让命运来分院吧——']);
      out.cards.push(toCard(d, { reason: '随机漫游' }));
    } else {
      out.text = '冥想盆暂时空空如也，随机不出东西来。';
    }
    out.chips = ['再来一篇', '最近写了什么'];
    return out;
  }

  if (/(这一页|这页|本页|当前页|这篇|这个项目|讲了什么)/.test(q)) {
    out.intent = 'thispage';
    if (current && current.type !== 'Page') {
      const bits = [];
      bits.push('这是一份' + typeLabel(current.type) + '：' + firstClause(current.summary, 90) + '。');
      if (current.tags.length) bits.push('标签：' + current.tags.slice(0, 6).join(' / ') + '。');
      if (current.headings.length) bits.push('主要章节：' + current.headings.slice(0, 5).map((h) => '「' + h + '」').join('、') + '。');
      out.text = bits.join('');
      current.related.forEach((r) => {
        const rd = docs.find((d) => d.url === r.url);
        if (rd) out.cards.push(toCard(rd, { reason: '关联项目' }));
      });
      out.chips = ['打开本页地图', '随机来一篇'];
    } else {
      out.text = '这一页更像是目录或索引，没有具体档案内容。试试问我某个关键词？';
      out.chips = defaultChips(path, pv);
    }
    return out;
  }

  if (/(多少|几个|几篇|统计|总共|一共)/.test(q)) {
    out.intent = 'stats';
    out.text = '冥想盆目前收着 ' + projects.length + ' 个项目、' + journals.length + ' 篇日志，全部按年份分好院了。';
    const archive = docs.find((d) => d.url === '/archive/');
    if (archive) out.cards.push(toCard(archive));
    return out;
  }

  if (/(最近|最新|新写|近期|latest|recent|更新)/.test(q)) {
    out.intent = 'latest';
    const pool = byDate(docs.filter((d) => d.type !== 'Page' && (!typeFilter || d.type === typeFilter))).slice(0, 4);
    out.text = pool.length ? '按时间倒序，最新的几份档案是：' : '还没有任何档案入库。';
    pool.forEach((d) => out.cards.push(toCard(d, { reason: relativeDate(d.date) })));
    out.chips = ['有哪些项目', '随机来一篇'];
    return out;
  }

  const yearMatch = q.match(/(20\d{2})\s*年?/);
  const analysis = analyzeQuery(q.replace(/20\d{2}\s*年?/, ' '));

  if (yearMatch && !analysis.terms.length) {
    out.intent = 'year';
    const y = yearMatch[1];
    const pool = byDate(docs.filter((d) => d.type !== 'Page' && d.date.indexOf(y) === 0 && (!typeFilter || d.type === typeFilter)));
    out.text = pool.length ? y + ' 年一共归档了 ' + pool.length + ' 份记录：' : y + ' 年的冥想盆里还没有记忆。';
    pool.slice(0, 6).forEach((d) => out.cards.push(toCard(d, { reason: d.date.replace(/-/g, '.') })));
    return out;
  }

  if (!analysis.terms.length && typeFilter) {
    out.intent = 'list';
    const pool = byDate(docs.filter((d) => d.type === typeFilter));
    out.text = '目前共有 ' + pool.length + ' 篇' + typeLabel(typeFilter) + '，都在这里了：';
    pool.slice(0, 6).forEach((d) => out.cards.push(toCard(d, { reason: d.status || d.category || relativeDate(d.date) })));
    return out;
  }

  // 默认：关键词检索
  let results = scoreDocs(docs, analysis, typeFilter);
  if (yearMatch) results = results.filter((r) => r.doc.date.indexOf(yearMatch[1]) === 0);
  const display = String(raw).trim().slice(0, 24);

  if (!results.length) {
    out.intent = 'miss';
    out.text = pick([
      '我把冥想盆翻了个底朝天，也没捞到和「' + display + '」有关的记忆。',
      '嗯……难，非常难……「' + display + '」不在任何一份档案里。'
    ]) + ' 换个关键词试试？';
    out.chips = topTags(pv, 5).concat(['有哪些项目']);
    return out;
  }

  const top = results.slice(0, 4).map((r) => toCard(r.doc, explain(r.doc, analysis, docs)));
  out.cards = top;
  out.text = pick([
    '嗯……让我想想……有了！和「' + display + '」最相关的是这几份：',
    '我感觉到了——这几份档案和「' + display + '」有关：',
    '戴上我想一想……就把它们分到这一院吧：'
  ]);
  if (top[0] && top[0].reason) out.text += '（首推《' + shortTitle(top[0].title) + '》，' + top[0].reason + '）';
  out.chips = ['再推荐点别的', '最近写了什么'];
  return out;
}
