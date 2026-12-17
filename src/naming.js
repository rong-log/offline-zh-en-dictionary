/**
 * 英文释义 -> 标识符命名的转换，不依赖 vscode
 */
const ARTICLES = new Set(["a", "an", "the"]);

/**
 * 前端约定俗成的短词表：把较长的英文单词替换为业界通用的简短形式。
 * 只收录"一看就懂"的标准缩写/短同义词，不造生僻简称，兼顾简短与语义化。
 * 生成候选时短词版优先，完整版仍保留供 Ctrl+Y 选择。
 */
const SHORT_FORMS = {
  notification: "notice",
  information: "info",
  description: "desc",
  configuration: "config",
  parameter: "param",
  property: "prop",
  button: "btn",
  message: "msg",
  number: "num",
  response: "res",
  request: "req",
  maximum: "max",
  minimum: "min",
  initialize: "init",
  environment: "env",
  document: "doc",
  directory: "dir",
  average: "avg",
  length: "len",
  previous: "prev",
  reference: "ref",
  calculate: "calc",
  execute: "exec",
};

const STYLES = [
  { id: "camelCase", label: "小驼峰" },
  { id: "PascalCase", label: "大驼峰" },
  { id: "snake_case", label: "下划线" },
  { id: "UPPER_SNAKE_CASE", label: "下划线(大写)" },
  { id: "words", label: "原样短语" },
];

/**
 * 组合短语时可省略的泛词（中文原词）：这类词单独出现时有意义，但作为
 * 多词短语的一部分时通常是可省的容器/后缀（如"人员库"≈"人员"）。
 * 生成候选时会额外给出省略该词的短版，并排在完整版前面。
 * 注意：只在多词组合中省略，单独选中该词时仍正常翻译。
 */
const OMITTABLE_TOKENS = new Set(["库", "清单"]);

/**
 * 判断一条释义是否已经是标识符形式（camelCase / PascalCase，如 handleDelete、hasFinished）。
 * 覆盖表里写好的驼峰词应作为整体保留，不被拆成小写单词后重拼。
 */
function isIdentifierSense(sense) {
  return /^[A-Za-z][A-Za-z0-9]*$/.test(sense) && /[A-Z]/.test(sense) && !/\s/.test(sense);
}

/** 把一条英文释义拆成单词：去掉括号补充说明和开头的 to，忽略冠词 */
function senseToWords(sense) {
  // 已经是标识符形式（如 handleDelete）时，作为不可拆分的原子词整体保留
  if (isIdentifierSense(sense)) {
    return [sense];
  }
  let text = sense
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .toLowerCase()
    .trim();
  if (text.startsWith("to ")) {
    text = text.slice(3);
  }
  return text
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !ARTICLES.has(word));
}

function capitalize(word) {
  // 原子词（已含大写、是完整标识符）保持原样，不破坏其内部驼峰
  if (isIdentifierSense(word)) {
    return word;
  }
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** 把单词列表里的长词替换为标准短词（原子标识符不处理） */
function shortenWords(words) {
  return words.map((w) => (isIdentifierSense(w) ? w : SHORT_FORMS[w] || w));
}

/** 按指定风格把单词列表拼成结果 */
function joinWords(words, style) {
  switch (style) {
    case "camelCase":
      return words.map((w, i) => (i === 0 ? w : capitalize(w))).join("");
    case "PascalCase":
      return words.map(capitalize).join("");
    case "snake_case":
      return words.map((w) => w.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase()).join("_");
    case "UPPER_SNAKE_CASE":
      return words.map((w) => w.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase()).join("_").toUpperCase();
    default:
      return words.join(" ");
  }
}

/** 非汉字片段按字母数字拆成小写单词（如 "Top5" -> ["top", "5"]） */
function otherToWords(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * 估算一个候选包含的"语义词数"：越少表示命名越简短。
 * - snake/UPPER_SNAKE：按下划线分段
 * - words：按空格分段
 * - camelCase：首字母 + 大写字母数；PascalCase：大写字母数
 */
function semanticWordCount(value, style) {
  if (style === "snake_case" || style === "UPPER_SNAKE_CASE") {
    return value.split("_").filter(Boolean).length;
  }
  if (style === "words") {
    return value.split(/\s+/).filter(Boolean).length;
  }
  const caps = (value.match(/[A-Z]/g) || []).length;
  return style === "PascalCase" ? caps : caps + 1;
}

/** 按语义词数升序稳定排序：短命名排前面；词数相同则保持原顺序（保留语义化首选） */
function sortByBrevity(candidates) {
  return candidates
    .map((c, i) => ({ c, i }))
    .sort((a, b) => {
      const diff = semanticWordCount(a.c.value, a.c.style) - semanticWordCount(b.c.value, b.c.style);
      return diff !== 0 ? diff : a.i - b.i;
    })
    .map((x) => x.c);
}

/**
 * 根据分词结果生成替换候选项
 * - 只有一个词条：每个释义 x 每种命名风格
 * - 多个片段：对每个词条的多个候选释义做笛卡尔组合（限制总数），
 *   让用户在 Ctrl+Y 里能看到更多候选（如"删除用户"同时给出 deleteUser / removeUser）
 * @returns {Array<{ value: string, style: string, styleLabel: string, sense: string }>}
 */
function buildCandidates(tokens) {
  const candidates = [];
  const seen = new Set();
  const push = (words, style, sense) => {
    if (!words.length) {
      return;
    }
    const value = joinWords(words, style.id);
    const key = `${value}\u0000${style.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push({ value, style: style.id, styleLabel: style.label, sense });
    }
  };

  const wordTokens = tokens.filter((t) => t.kind === "word");
  const singleWord = wordTokens.length === 1 && tokens.every((t) => t.kind === "word");

  if (singleWord) {
    for (const sense of wordTokens[0].senses) {
      const words = senseToWords(sense);
      const short = shortenWords(words);
      // 短词版优先，完整版作为补充候选
      for (const style of STYLES) {
        push(short, style, sense);
      }
      if (short.join(" ") !== words.join(" ")) {
        for (const style of STYLES) {
          push(words, style, sense);
        }
      }
    }
    return sortByBrevity(candidates);
  }

  // 多片段：把每个词条拆成「候选释义词列表」，非汉字片段原样保留
  // 每个释义同时给出短词版和完整版，短词版排在前面
  // 对相邻词条的候选做笛卡尔组合，最多保留 MAX_COMBOS 组
  const segments = tokens.map((token) => {
    if (token.kind === "other") {
      return [{ words: otherToWords(token.text), sense: token.text }];
    }
    if (token.kind === "unknown") {
      return null; // 未收录汉字不参与组合
    }
    // 每个词条取前几个候选释义，每个释义附带短词变体（短词优先）
    const variants = [];
    // 可省略泛词：先放一个空变体，让组合能生成"省略该词"的更短命名
    if (OMITTABLE_TOKENS.has(token.text) && tokens.length > 1) {
      variants.push({ words: [], sense: token.text, omitted: true });
    }
    for (const sense of token.senses.slice(0, MAX_SENSES_PER_WORD)) {
      const words = senseToWords(sense);
      const short = shortenWords(words);
      variants.push({ words: short, sense });
      if (short.join(" ") !== words.join(" ")) {
        variants.push({ words, sense });
      }
    }
    return variants;
  });

  const combos = cartesian(segments, MAX_COMBOS);
  for (const combo of combos) {
    const words = combo.reduce((acc, seg) => acc.concat(seg.words), []);
    const sense = combo.map((seg) => seg.sense).join(" / ");
    for (const style of STYLES) {
      push(words, style, sense);
    }
  }
  return sortByBrevity(candidates);
}

const MAX_SENSES_PER_WORD = 2; // 每个词条最多取前 2 个候选释义参与组合
const MAX_COMBOS = 12; // 组合总数上限，超出则截断

/**
 * 对若干组候选做笛卡尔组合。
 * segments: Array<Array<{words,sense}> | null>，null 表示不参与组合的片段（跳过）。
 * 组合数超出 limit 时截断（优先保留每组更靠前的候选）。
 */
function cartesian(segments, limit) {
  // 过滤掉 null 片段，但记录其位置（这里 unknown 片段不含词，直接跳过即可）
  const groups = segments.filter((g) => g !== null);
  if (groups.length === 0) {
    return [];
  }
  let combos = groups[0].map((item) => [item]);
  for (let i = 1; i < groups.length; i += 1) {
    const next = [];
    for (const combo of combos) {
      for (const item of groups[i]) {
        next.push(combo.concat([item]));
        if (next.length >= limit) {
          break;
        }
      }
      if (next.length >= limit) {
        break;
      }
    }
    combos = next;
  }
  return combos;
}

module.exports = { STYLES, senseToWords, joinWords, shortenWords, buildCandidates };
