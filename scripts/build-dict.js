/**
 * 将 CC-CEDICT 原始文件（cedict_ts.u8）构建为插件使用的离线索引 data/dict.json
 *
 * 用法：
 *   node scripts/build-dict.js <cedict_ts.u8 路径>
 *
 * 输出结构：
 *   {
 *     meta:    { source, license, entryCount, builtAt, maxKeyLen },
 *     words:   { "门诊": ["mén zhěn", "outpatient service", ...] },  // [0] 为拼音，其余为英文释义
 *     aliases: { "門診": "门诊" }                                      // 繁体 -> 简体
 *   }
 */
const fs = require("fs");
const path = require("path");

const input = process.argv[2];
if (!input) {
  console.error("用法: node scripts/build-dict.js <cedict_ts.u8 路径>");
  process.exit(1);
}

const ENTRY_RE = /^(\S+)\s+(\S+)\s+\[([^\]]*)\]\s*\/(.+)\/\s*$/;
const HAN_PAIR_RE = /(\p{Script=Han}+)\|(\p{Script=Han}+)/gu;
const HAN_PINYIN_RE = /(\p{Script=Han}+)\[[^\]]*\]/gu;
const BRACKET_RE = /\[([^\]]*)\]/gu;
const SYLLABLE_RE = /([a-zA-Z:]+)([1-5])/gu;
const MEASURE_WORD_RE = /^CL[:：]/;
const MAX_SENSES = 8;

// 前端开发术语覆盖表（来自 frontend-overrides.js，供完整重建与增量补丁共用）
const { FRONTEND_OVERRIDES } = require("./frontend-overrides");

// 软件开发场景的高频词：这些英文词在变量命名里最常用，排序时优先
const DEV_PRIORITY = new Map([
  ["task", 1000], ["get", 990], ["query", 980], ["list", 970],
  ["user", 960], ["data", 950], ["config", 940], ["manage", 930],
  ["role", 920], ["permission", 910], ["button", 900], ["handle", 890],
  ["process", 880], ["info", 870], ["detail", 860], ["create", 850],
  ["update", 840], ["delete", 830], ["search", 820], ["select", 810],
  ["save", 800], ["load", 790], ["name", 780], ["id", 770],
  ["count", 760], ["total", 750], ["status", 740], ["type", 730],
  ["time", 720], ["date", 710], ["size", 700], ["value", 690],
  ["key", 680], ["page", 670], ["form", 660], ["table", 650],
  ["file", 640], ["add", 630], ["edit", 620], ["view", 610],
  ["permission", 605], ["config", 604], ["configuration", 603],
  ["option", 602], ["setting", 601], ["authority", 600],
  ["privilege", 599], ["access", 598], ["scope", 597],
]);

/**
 * 给一条英文释义打分，用于在词条内重新排序。
 * 目标：让简短、纯单词、开发常用词的释义排在前面。
 */
function scoreSense(sense) {
  let score = 0;
  const words = sense
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  // 词越少越短，得分越高
  score -= words.length * 200;
  score -= sense.length * 2;

  // 含 "to "（动词不定式）或括号说明的释义降级
  if (/^to\b/.test(sense)) {
    score -= 300;
  }
  if (/[()]/.test(sense)) {
    score -= 200;
  }
  if (/\bCL\b/.test(sense)) {
    score -= 500;
  }

  // 命中开发高频词：完全命中则大幅加分，让 task/get/query 等排到最前
  for (const word of words) {
    if (DEV_PRIORITY.has(word)) {
      score += DEV_PRIORITY.get(word) + 5000;
    }
  }
  return score;
}

/** 对词条的英文释义列表按 scoreSense 从高到低排序 */
function rankSenses(senses) {
  return senses
    .map((sense, index) => ({ sense, index, score: scoreSense(sense) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.sense);
}

const TONE_MARKS = {
  a: "āáǎà",
  e: "ēéěè",
  i: "īíǐì",
  o: "ōóǒò",
  u: "ūúǔù",
  v: "ǖǘǚǜ",
};

/** 给单个带数字声调的音节加声调符号，如 "men2" -> "mén"，"lv4" -> "lǜ"，"de5" -> "de" */
function toneMark(base, tone) {
  if (tone === "5") {
    return base.replace(/u:/g, "ü").replace(/v/g, "ü");
  }
  // 原始数据用 "lu:" 或 "lv" 表示 lü
  let letters = base.replace(/u:/g, "v");
  const lower = letters.toLowerCase();
  let index = lower.indexOf("a");
  if (index === -1) {
    index = lower.indexOf("e");
  }
  if (index === -1 && lower.includes("ou")) {
    index = lower.indexOf("o");
  }
  if (index === -1) {
    index = Math.max(
      lower.lastIndexOf("i"),
      lower.lastIndexOf("o"),
      lower.lastIndexOf("u"),
      lower.lastIndexOf("v")
    );
  }
  if (index === -1) {
    return letters.replace(/v/g, "ü");
  }
  const vowel = lower[index];
  const marked = TONE_MARKS[vowel][Number(tone) - 1];
  return letters.slice(0, index) + marked + letters.slice(index + 1).replace(/v/g, "ü");
}

/** 将数字声调拼音转为声调符号拼音，如 "men2 zhen3" -> "mén zhěn" */
function toToneMarks(pinyin) {
  return pinyin
    .replace(SYLLABLE_RE, (_, base, tone) => toneMark(base, tone))
    .replace(/v/g, "ü");
}

/** 清理单条英文释义：去掉交叉引用的拼音，"繁|简" 只保留简体，异读音拼音转为声调符号 */
function cleanSense(raw) {
  return raw
    .replace(HAN_PINYIN_RE, "$1")
    .replace(HAN_PAIR_RE, "$2")
    .replace(BRACKET_RE, (_, inner) => `[${toToneMarks(inner)}]`)
    .replace(/\s+/g, " ")
    .trim();
}

function parseLine(line) {
  const match = ENTRY_RE.exec(line);
  if (!match) {
    return null;
  }
  const [, traditional, simplified, pinyin, defs] = match;
  const senses = [];
  for (const def of defs.split("/")) {
    for (const raw of def.split(";")) {
      const sense = cleanSense(raw);
      // "CL:个" 是量词标注，不是英文释义
      if (sense && !MEASURE_WORD_RE.test(sense) && !senses.includes(sense)) {
        senses.push(sense);
      }
    }
  }
  return { traditional, simplified, pinyin: toToneMarks(pinyin.trim()), senses };
}

function build(content) {
  const words = Object.create(null);
  const aliases = Object.create(null);
  let entryCount = 0;
  let skipped = 0;

  for (const line of content.split("\n")) {
    if (!line || line.startsWith("#")) {
      continue;
    }
    const entry = parseLine(line);
    if (!entry || entry.senses.length === 0) {
      skipped += 1;
      continue;
    }
    entryCount += 1;

    const existing = words[entry.simplified];
    if (existing) {
      // 合并多条词条后整体重排，确保开发友好释义在前
      const merged = existing.slice(1);
      for (const sense of entry.senses) {
        if (!merged.includes(sense)) {
          merged.push(sense);
        }
      }
      const ranked = rankSenses(merged).slice(0, MAX_SENSES);
      words[entry.simplified] = [existing[0], ...ranked];
    } else {
      words[entry.simplified] = [entry.pinyin, ...rankSenses(entry.senses).slice(0, MAX_SENSES)];
    }

    // 前端术语覆盖：命中则只保留覆盖表候选，剔除词典原生噪音释义
    const override = FRONTEND_OVERRIDES.get(entry.simplified);
    if (override) {
      const item = words[entry.simplified];
      words[entry.simplified] = [item[0], ...override];
    }

    if (entry.traditional !== entry.simplified && !aliases[entry.traditional]) {
      aliases[entry.traditional] = entry.simplified;
    }
  }

  // 显式插入覆盖词条：无论源数据里有没有该词（如组合短语"删除操作""是否完成"），
  // 都确保它以覆盖表指定的英文释义存在于词典中（已存在则只保留覆盖候选）
  for (const [word, senses] of FRONTEND_OVERRIDES) {
    if (words[word]) {
      // 已存在：只保留覆盖候选（兜底，正常情况循环里已处理）
      words[word] = [words[word][0], ...senses];
    } else {
      // 不存在：新插入词条，拼音留空
      words[word] = ["", ...senses];
    }
  }

  const maxKeyLen = Object.keys(words).reduce((max, key) => Math.max(max, key.length), 0);
  const meta = {
    source: "CC-CEDICT (https://www.mdbg.net/chinese/dictionary?page=cc-cedict)",
    license: "CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)",
    entryCount,
    skipped,
    builtAt: new Date().toISOString(),
    maxKeyLen,
  };
  return { meta, words, aliases };
}

const content = fs.readFileSync(input, "utf8");
const started = Date.now();
const dict = build(content);
const outDir = path.join(__dirname, "..", "data");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "dict.json");
fs.writeFileSync(outFile, JSON.stringify(dict));

const sizeMb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(
  `词条 ${dict.meta.entryCount} 条，繁体别名 ${Object.keys(dict.aliases).length} 条，` +
    `跳过 ${dict.meta.skipped} 行，最长词 ${dict.meta.maxKeyLen} 字，` +
    `输出 ${sizeMb} MB，耗时 ${Date.now() - started} ms`
);
