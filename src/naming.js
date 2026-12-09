/**
 * 英文释义 -> 标识符命名的转换，不依赖 vscode
 */
const ARTICLES = new Set(["a", "an", "the"]);

const STYLES = [
  { id: "camelCase", label: "小驼峰" },
  { id: "PascalCase", label: "大驼峰" },
  { id: "snake_case", label: "下划线" },
  { id: "UPPER_SNAKE_CASE", label: "下划线(大写)" },
  { id: "words", label: "原样短语" },
];

/** 把一条英文释义拆成单词：去掉括号补充说明和开头的 to，忽略冠词 */
function senseToWords(sense) {
  let text = sense
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .toLowerCase();
  if (text.replace(/^to\s+/, "").trim()) {
    text = text.replace(/^to\s+/, "");
  }
  return text
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !ARTICLES.has(word));
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** 按指定风格把单词列表拼成结果 */
function joinWords(words, style) {
  switch (style) {
    case "camelCase":
      return words.map((w, i) => (i === 0 ? w : capitalize(w))).join("");
    case "PascalCase":
      return words.map(capitalize).join("");
    case "snake_case":
      return words.join("_");
    case "UPPER_SNAKE_CASE":
      return words.join("_").toUpperCase();
    default:
      return words.join(" ");
  }
}

/** 非汉字片段按字母数字拆成小写单词（如 "Top5" -> ["top", "5"]） */
function otherToWords(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * 根据分词结果生成替换候选项
 * - 只有一个词条：每个释义 x 每种命名风格
 * - 多个片段：词条取第一释义、非汉字片段原样保留，拼成短语后按风格生成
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
      for (const style of STYLES) {
        push(words, style, sense);
      }
    }
    return candidates;
  }

  const words = [];
  const parts = [];
  for (const token of tokens) {
    if (token.kind === "word") {
      words.push(...senseToWords(token.senses[0]));
      parts.push(token.senses[0]);
    } else if (token.kind === "other") {
      words.push(...otherToWords(token.text));
    }
  }
  const sense = parts.join(" / ") || tokens.map((t) => t.text).join("");
  for (const style of STYLES) {
    push(words, style, sense);
  }
  return candidates;
}

module.exports = { STYLES, senseToWords, joinWords, buildCandidates };
