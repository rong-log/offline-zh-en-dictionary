/**
 * 离线中英词典：加载 data/dict.json，提供查词与中文分词（正向最长匹配）
 * 不依赖 vscode，可在 Node 中直接测试
 */
const fs = require("fs");
const path = require("path");

const HAN_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const MAX_SENSES = 6;
const UNKNOWN_COST = 10;
const OTHER_COST = 1;

class Dictionary {
  /**
   * @param {{ meta: object, words: Object<string, string[]>, aliases: Object<string, string> }} raw
   */
  constructor(raw) {
    this.meta = raw.meta;
    this.words = raw.words;
    this.aliases = raw.aliases || {};
    this.maxKeyLen = (raw.meta && raw.meta.maxKeyLen) || 8;
  }

  /** 查单个词条（支持繁体别名），找不到返回 null */
  lookup(word) {
    const key = this.words[word] ? word : this.aliases[word];
    const item = key ? this.words[key] : undefined;
    if (!item) {
      return null;
    }
    return { word: key, pinyin: item[0], senses: item.slice(1, MAX_SENSES + 1) };
  }

  /**
   * 将文本切分为若干片段并附带释义
   *
   * 使用动态规划求总代价最小的切分：每个词条代价为 1 + 1/(词长+1)，
   * 因此优先选择词数最少的方案，词数相同时优先选择词长更均衡的方案。
   * 例如"医疗费用"会切成"医疗 | 费用"而不是"医疗费 | 用"。
   *
   * @returns {Array<{ kind: "word" | "unknown" | "other", text: string, pinyin?: string, senses?: string[] }>}
   */
  translate(text) {
    const length = text.length;
    // best[i]：前 i 个字符的最小总代价；tokenLen[i]：达到该代价时最后一个片段的长度
    const best = new Float64Array(length + 1).fill(Infinity);
    const tokenLen = new Int32Array(length + 1);
    const entries = new Array(length + 1);
    best[0] = 0;

    for (let i = 1; i <= length; i += 1) {
      // 兜底：单个字符。非汉字片段记为 other，未收录的汉字记为 unknown（代价高，尽量避免）
      const isHan = HAN_RE.test(text[i - 1]);
      let minCost = best[i - 1] + (isHan ? UNKNOWN_COST : OTHER_COST);
      let bestLen = 1;
      let bestEntry = null;

      const maxLen = Math.min(i, this.maxKeyLen);
      for (let len = 1; len <= maxLen; len += 1) {
        const entry = this.lookup(text.slice(i - len, i));
        if (!entry) {
          continue;
        }
        const cost = best[i - len] + 1 + 1 / (len + 1);
        if (cost < minCost) {
          minCost = cost;
          bestLen = len;
          bestEntry = entry;
        }
      }
      best[i] = minCost;
      tokenLen[i] = bestLen;
      entries[i] = bestEntry;
    }

    // 回溯得到片段，再把相邻的单字符片段合并
    const reversed = [];
    for (let i = length; i > 0; i -= tokenLen[i]) {
      const entry = entries[i];
      if (entry) {
        reversed.push({ kind: "word", text: entry.word, pinyin: entry.pinyin, senses: entry.senses });
      } else {
        reversed.push({ kind: HAN_RE.test(text[i - 1]) ? "unknown" : "other", text: text[i - 1] });
      }
    }
    return mergeSingles(reversed.reverse());
  }

  /** 取一段文本中所有已识别的词条（去重，保持出现顺序） */
  static uniqueWords(tokens) {
    const seen = new Set();
    return tokens.filter((t) => {
      if (t.kind !== "word" || seen.has(t.text)) {
        return false;
      }
      seen.add(t.text);
      return true;
    });
  }
}

/** 合并相邻的同类单字符片段（如 "t" "o" "p" "5" -> "top5"） */
function mergeSingles(tokens) {
  const merged = [];
  for (const token of tokens) {
    const last = merged[merged.length - 1];
    if (last && last.kind !== "word" && last.kind === token.kind) {
      last.text += token.text;
    } else {
      merged.push({ ...token });
    }
  }
  return merged;
}

/** 异步读取并解析词典文件 */
async function loadDictionary(dataDir) {
  const file = path.join(dataDir, "dict.json");
  const content = await fs.promises.readFile(file, "utf8");
  return new Dictionary(JSON.parse(content));
}

module.exports = { Dictionary, loadDictionary, HAN_RE };
