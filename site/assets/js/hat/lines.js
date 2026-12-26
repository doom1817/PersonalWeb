// 分院帽台词引擎：自动从冥想盆（pensieve.json）衍生海量台词 + Frontmatter hatLines + 魔法世界彩蛋
import { getPensieve, findDocByUrl, typeLabel, shortTitle, firstClause, relativeDate } from './pensieve.js';

let deck = [];
let deckPath = '';
let lastSpoken = '';

const WIZARD_LORE = [
  { tag: 'HAT', mood: 'curious', text: '嗯……难，非常难……你说这份档案该分到「工程院」还是「灵感院」？' },
  { tag: 'RAVENCLAW', mood: 'idle', text: '过人的聪明才智是人类最大的财富——所以记得把好思路写进 Journal 留下来。' },
  { tag: 'PENSIEVE', mood: 'idle', text: '点下面 ASK 可以往「冥想盆」里提问，我只引用真实存在的档案，绝不瞎编链接。' },
  { tag: 'MAP', mood: 'curious', text: '按住我顶部的标题栏，可以把监视窗拖到屏幕左侧或右侧吸附。' },
  { tag: 'TIP', mood: 'idle', text: '试试在正文里用鼠标划选几个关键词，我会主动问你要不要帮你在站内搜一下。' },
  { tag: 'HAT', mood: 'happy', text: '我在霍格沃茨给人分了一千年院，退休后在 Kdoom 这里给代码和日志分类，也挺带劲。' },
  { tag: 'MAP', mood: 'idle', text: '找不到章节坐标？点一下 MAP，活点地图会直接标出这一页的所有小节。' }
];

function normPath(path) {
  const p = path || window.location.pathname || '/';
  return p.endsWith('/') ? p : p + '/';
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getSeasonalLines() {
  const now = new Date();
  const lines = [];
  const h = now.getHours();
  const day = now.getDay();
  const month = now.getMonth() + 1;
  const date = now.getDate();

  if (h >= 0 && h < 6) {
    lines.push({ tag: 'NIGHT', mood: 'curious', text: '凌晨还在翻阅禁书区？注意护眼，熬夜写代码容易把分号写丢。' });
  } else if (h >= 12 && h < 14) {
    lines.push({ tag: 'NOON', mood: 'happy', text: '午间休整时段——哪怕是分院帽，吃饱了才更有力气翻冥想盆。' });
  }

  if (day === 5) {
    lines.push({ tag: 'FRIDAY', mood: 'happy', text: '周五了！离周末折腾个人项目和写日记又近了一步。' });
  } else if (day === 0 || day === 6) {
    lines.push({ tag: 'WEEKEND', mood: 'idle', text: '周末适合慢吞吞整理技术档案，或者点一下 ROAM 随缘翻一篇旧记录。' });
  }

  if (month === 12 && date >= 24) {
    lines.push({ tag: 'SEASON', mood: 'happy', text: '岁末年终，正是回看一年 Archive 时间轴的好时候。' });
  } else if (month === 1 && date <= 7) {
    lines.push({ tag: 'NEW YEAR', mood: 'happy', text: '新年伊始，冥想盆又准备好吃下这一年的新项目和日志了。' });
  }
  return lines;
}

function buildAutoLines(pathname) {
  const pv = getPensieve();
  const p = normPath(pathname);
  const current = findDocByUrl(p);
  const priority = [];
  const general = [];

  // 1. 当前页自定义 Frontmatter hatLines（最高优先）
  if (current && Array.isArray(current.hatLines) && current.hatLines.length) {
    current.hatLines.forEach((line) => {
      if (line) priority.push({ tag: shortTitle(current.title).toUpperCase(), mood: 'curious', text: String(line) });
    });
  }

  // 2. 当前页自动推导台词
  if (current && current.type !== 'Page') {
    const st = shortTitle(current.title);
    if (current.headings.length) {
      const hPick = current.headings[Math.floor(Math.random() * current.headings.length)];
      priority.push({
        tag: st.toUpperCase(),
        mood: 'curious',
        text: '这一页里有一节叫「' + hPick + '」——点下方 MAP 可以直接跳过去看。'
      });
    }
    if (current.tags.length >= 2) {
      priority.push({
        tag: 'STACK',
        mood: 'idle',
        text: '《' + st + '》背后用到的关键词：' + current.tags.slice(0, 4).join(' · ') + '。'
      });
    }
    if (current.related && current.related.length) {
      const rel = current.related[0];
      priority.push({
        tag: 'LINK',
        mood: 'happy',
        text: '这篇记录在冥想盆里连着关联项目《' + shortTitle(rel.title) + '》，有兴趣可以顺藤摸瓜。',
        cta: { label: '去看关联项目 →', url: rel.url }
      });
    }
    if (current.words > 120) {
      priority.push({
        tag: 'ARCHIVE',
        mood: 'idle',
        text: '这份' + typeLabel(current.type) + '约 ' + current.words + ' 字' + (current.status ? '，目前状态为 ' + current.status : '') + '。'
      });
    }
  } else if (p === '/') {
    priority.push({
      tag: 'HOME',
      mood: 'idle',
      text: '欢迎踏入 KDOOM. 个人档案室。鼠标悬停在项目卡片上，我会悄悄告诉你它的看点。'
    });
  } else if (p === '/projects/') {
    priority.push({
      tag: 'PROJECTS',
      mood: 'curious',
      text: '试试上面的分类筛选按钮，网格重排是原生 View Transitions 驱动的。'
    });
  } else if (p === '/journal/') {
    priority.push({
      tag: 'JOURNAL',
      mood: 'idle',
      text: '日志行右侧的 [+] 可以原地展开摘要，不用跳页就能快览。'
    });
  } else if (p === '/about/') {
    priority.push({
      tag: 'ABOUT',
      mood: 'idle',
      text: '整站坚持纯静态 Markdown、零数据库、零臃肿框架，换服务器也能几分钟搬完。'
    });
  } else if (p === '/archive/') {
    priority.push({
      tag: 'ARCHIVE',
      mood: 'curious',
      text: '这份编年总表是 Hugo 构建时自动聚合的，一滴人工维护汗水都没流。'
    });
  } else if (p === '/links/') {
    priority.push({
      tag: 'OWL POST',
      mood: 'idle',
      text: '长篇技术文驻扎在 CSDN 和 GitHub，这里只安放经得起时间留存的档案。'
    });
  }

  // 3. 从全站冥想盆内容自动生成的知识趣闻（站点每新增一篇文章/项目，台词库自动变大）
  if (pv && Array.isArray(pv.docs)) {
    const contentDocs = pv.docs.filter((d) => d.type !== 'Page');
    contentDocs.forEach((d) => {
      if (current && d.url === current.url) return;
      const st = shortTitle(d.title);

      if (d.type === 'Project' && d.tags.length) {
        general.push({
          tag: 'TRIVIA',
          mood: 'curious',
          text: '你知道吗？项目《' + st + '》用到了 ' + d.tags.slice(0, 3).join(' / ') + '——' + firstClause(d.summary, 32) + '。',
          cta: { label: '打开项目 →', url: d.url }
        });
      }
      if (d.type === 'Journal' && d.date) {
        general.push({
          tag: 'MEMORY',
          mood: 'idle',
          text: relativeDate(d.date) + ' Kdoom 写过一篇《' + st + '》，要从冥想盆里调出来看看吗？',
          cta: { label: '阅读日志 →', url: d.url }
        });
      }
      if (d.headings.length) {
        const h = d.headings[Math.floor(Math.random() * d.headings.length)];
        general.push({
          tag: 'PENSIEVE',
          mood: 'curious',
          text: '我在《' + st + '》里翻到一节叫「' + h + '」，听起来挺值得一读。',
          cta: { label: '直达档案 →', url: d.url }
        });
      }
    });

    if (pv.site && pv.site.now) {
      general.push({
        tag: 'NOW',
        mood: 'idle',
        text: 'Kdoom 最近的主线是：' + pv.site.now + '。'
      });
    }
  }

  return priority.concat(shuffle(general.concat(WIZARD_LORE, getSeasonalLines())));
}

export function resetDeckForPath(pathname) {
  deckPath = normPath(pathname);
  deck = buildAutoLines(deckPath);
}

export function drawNextLine(pathname) {
  const p = normPath(pathname);
  if (!deck.length || deckPath !== p) {
    resetDeckForPath(p);
  }
  let item = deck.shift();
  if (item && item.text === lastSpoken && deck.length) {
    deck.push(item);
    item = deck.shift();
  }
  if (!item) {
    item = WIZARD_LORE[0];
  }
  lastSpoken = item.text;
  return item;
}

export function getTimeGreeting() {
  const pv = getPensieve();
  const pCount = pv ? pv.docs.filter((d) => d.type === 'Project').length : 0;
  const jCount = pv ? pv.docs.filter((d) => d.type === 'Journal').length : 0;
  const stat = pCount || jCount ? '冥想盆已载入 ' + pCount + ' 个项目与 ' + jCount + ' 篇日志。' : '';
  const h = new Date().getHours();

  if (h >= 0 && h < 6) {
    return {
      tag: 'NIGHT',
      mood: 'curious',
      text: '凌晨好，夜猫子巫师。' + stat + '点 ASK 可以直接向我检索站内档案。'
    };
  }
  if (h >= 6 && h < 12) {
    return {
      tag: 'MORNING',
      mood: 'happy',
      text: '早安！分院帽已醒来。' + stat + '想找点什么直接点 ASK。'
    };
  }
  if (h >= 12 && h < 18) {
    return {
      tag: 'AFTERNOON',
      mood: 'idle',
      text: '下午好，分院帽值班中。' + stat + '悬停项目卡片或点 ROAM 试试看。'
    };
  }
  return {
    tag: 'EVENING',
    mood: 'idle',
    text: '晚上好，欢迎光临 Kdoom 的数字档案室。' + stat + '需要找什么随时点 ASK。'
  };
}

export function getHoverLine(doc) {
  if (!doc) return null;
  const st = shortTitle(doc.title);
  if (doc.hatLines && doc.hatLines.length) {
    return {
      tag: st.toUpperCase(),
      mood: 'curious',
      text: doc.hatLines[Math.floor(Math.random() * doc.hatLines.length)]
    };
  }
  if (doc.type === 'Project') {
    const stack = doc.tags.length ? '（' + doc.tags.slice(0, 3).join(' · ') + '）' : '';
    return {
      tag: 'INSPECT',
      mood: 'curious',
      text: '看中《' + st + '》了？' + firstClause(doc.summary, 44) + stack + '。'
    };
  }
  return {
    tag: 'INSPECT',
    mood: 'curious',
    text: '《' + st + '》写于 ' + (doc.date ? doc.date.replace(/-/g, '.') : '近期') + '：' + firstClause(doc.summary, 46) + '。'
  };
}

export function getRoamPick(pathname) {
  const pv = getPensieve();
  if (!pv || !pv.docs.length) return null;
  const p = normPath(pathname);
  const pool = pv.docs.filter((d) => d.type !== 'Page' && d.url !== p);
  const list = pool.length ? pool : pv.docs.filter((d) => d.type !== 'Page');
  if (!list.length) return null;
  const d = list[Math.floor(Math.random() * list.length)];
  const st = shortTitle(d.title);

  let reason = firstClause(d.summary, 44);
  if (d.headings && d.headings.length) {
    reason = '里面有「' + d.headings[0] + '」，' + firstClause(d.summary, 32);
  }
  const openers = [
    '嗯……分院结果出来了！把你分去《' + st + '》：',
    '从冥想盆里捞出一缕记忆——《' + st + '》：',
    '今天的随机推荐是《' + st + '》：'
  ];
  return {
    doc: d,
    tag: 'ROAM · ' + typeLabel(d.type),
    mood: 'happy',
    text: openers[Math.floor(Math.random() * openers.length)] + reason + '。',
    cta: { label: '前往阅读 →', url: d.url }
  };
}

export function getUnfoldSpell() {
  return {
    tag: 'MAP SPELL',
    mood: 'happy',
    text: '我庄严宣誓我不怀好意。分院帽与冥想盆已重新就位！'
  };
}

export function getDockSpell() {
  return {
    tag: 'MISCHIEF',
    mood: 'happy',
    text: '恶作剧完毕。'
  };
}
